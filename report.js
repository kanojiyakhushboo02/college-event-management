import { db, storage, auth } from "./firebase/firebase.js";
import { doc, getDoc, updateDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// 📌 FILE UPLOAD CONSTANTS (Keep within Firebase free plan)
const MAX_ATTENDANCE_SIZE = 2 * 1024 * 1024; // 2 MB
const MAX_BROCHURE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf', 'image/webp'];

/**
 * Compress image file to reduce size (client-side)
 * Resize to 1280px max width, convert to WebP, 65% quality
 */
async function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        
        // Resize: max 1280px width
        if (width > 1280) {
          const scale = 1280 / width;
          width = 1280;
          height *= scale;
        }
        
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        
        // Convert to WebP, 65% quality
        canvas.toBlob((blob) => {
          resolve(new File([blob], file.name.replace(/\.[^/.]+$/, '') + '.webp', { type: 'image/webp', lastModified: Date.now() }));
        }, 'image/webp', 0.65);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}

/**
 * Validate and prepare file for upload
 */
async function validateAndPrepareFile(file, fieldType) {
  if (!file) return null;
  
  const maxSize = fieldType === 'attendance' ? MAX_ATTENDANCE_SIZE : MAX_BROCHURE_SIZE;
  
  // Check type
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(`Invalid file type: ${file.type}. Allowed: JPEG, PNG, PDF, WebP`);
  }
  
  // Compress images if needed
  let processedFile = file;
  if (file.type.startsWith('image/')) {
    processedFile = await compressImage(file);
  }
  
  // Check size after compression
  if (processedFile.size > maxSize) {
    const maxMB = maxSize / (1024 * 1024);
    throw new Error(`File too large. Max: ${maxMB}MB. Got: ${(processedFile.size / (1024 * 1024)).toFixed(2)}MB`);
  }
  
  return processedFile;
}

/**
 * Upload file to Firebase Storage
 */
async function uploadFileToStorage(file, activityId, subActivityIndex, fieldType) {
  if (!file) return null;
  
  const timestamp = Date.now();
  const fileExt = file.name.split('.').pop().toLowerCase();
  const fileName = `activity_${activityId}_sub${subActivityIndex}_${fieldType}_${timestamp}.${fileExt}`;
  const storageRef = ref(storage, `reports/${activityId}/${fileName}`);
  
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  
  return {
    name: file.name,
    url: downloadURL,
    size: file.size,
    type: file.type,
    uploadedAt: new Date().toISOString()
  };
}

/**
 * Upload all pending files for a report
 */
async function uploadPendingFiles(activityId, pendingUploads) {
  if (!pendingUploads || pendingUploads.length === 0) return [];
  
  const uploadedMetadata = [];
  
  for (const upload of pendingUploads) {
    try {
      const processed = await validateAndPrepareFile(upload.file, upload.field);
      if (processed) {
        const metadata = await uploadFileToStorage(processed, activityId, upload.subIndex, upload.field);
        uploadedMetadata.push({
          subIndex: upload.subIndex,
          field: upload.field,
          metadata: metadata
        });
        console.log(`✓ Uploaded: ${upload.field} for sub-activity ${upload.subIndex}`);
      }
    } catch (error) {
      console.error(`✗ Upload failed for ${upload.field}:`, error.message);
      throw error;
    }
  }
  
  return uploadedMetadata;
}

/**
 * Update sub-activity with uploaded file metadata
 */
function updateSubActivitiesWithUploads(subActivities, uploadedMetadata) {
  for (const meta of uploadedMetadata) {
    if (subActivities[meta.subIndex]) {
      if (!subActivities[meta.subIndex].uploads) {
        subActivities[meta.subIndex].uploads = {};
      }
      subActivities[meta.subIndex].uploads[meta.field] = meta.metadata;
    }
  }
  return subActivities;
}

async function loadActivityReport() {
  const activityId = localStorage.getItem("activityId");
  const action = localStorage.getItem("action");

  if (!activityId) {
    alert("No activity selected");
    location.href = "activities.html";
    return;
  }

  try {
    const docRef = doc(db, "activities", activityId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      alert("Activity not found");
      location.href = "activities.html";
      return;
    }

    const d = docSnap.data();

    /* 🔹 SUB ACTIVITIES with uploads */
    const subsHTML = (d.subs && d.subs.length)
      ? d.subs.map((s, i) => {
          let uploadsHTML = '';
          if (s.uploads) {
            if (s.uploads.brochure) {
              uploadsHTML += `<br><a href="${s.uploads.brochure.url}" target="_blank">📄 Brochure</a>`;
            }
            if (s.uploads.attendance) {
              uploadsHTML += `<br><a href="${s.uploads.attendance.url}" target="_blank">📸 Attendance</a>`;
            }
          }
          return `
          <tr>
            <td class="label">Sub Activity ${i + 1}</td>
            <td>
              <b>${s.title || "N/A"}</b><br>
              Date: ${s.date || "N/A"}<br>
              Participants: ${(parseInt(s.sw || 0) + parseInt(s.so || 0) + parseInt(s.fw || 0) + parseInt(s.fo || 0)) || "N/A"}
              ${uploadsHTML}
            </td>
          </tr>
        `;
        }).join("")
      : `
          <tr>
            <td class="label">Sub Activities</td>
            <td>N/A</td>
          </tr>
        `;

    /* 🔹 REPORT HTML */
    const reportHTML = `
    <div id="pdf">
      <div class="header">
        <div class="header-center">
          Janseva Samiti Sanchalit<br>
          <b>Shri M. D. Shah Mahila College of Arts & Commerce</b><br>
          Recognised Under Section 2(f) & 12(B) of UGC<br>
          Affiliated to S. N. D. T. Women's University, Mumbai<br>
          Accredited 'A' Grade with CGPA-3.04 (4th Cycle) by NAAC
        </div>

        <div class="header-right">
          B. J. Patel Road, Malad (West)<br>
          Mumbai – 400064, Maharashtra, INDIA<br>
          Phone: +91-22-2882-4860 / 61319000<br>
          E-mail: mdshahmahilacollege@gmail.com<br>
          Website: www.mdsmc.ac.in
        </div>
      </div>

      <div class="title">ACTIVITY REPORT</div>

      <table>
        <tr><td class="label">Department</td><td>${d.dept || "N/A"}</td></tr>
        <tr><td class="label">Name of the Activity</td><td>${d.activity || "N/A"}</td></tr>
        <tr><td class="label">Academic Year</td><td>${d.year || "N/A"}</td></tr>
        <tr><td class="label">NAAC Criterion</td><td>${d.naac || "N/A"}</td></tr>
        <tr><td class="label">Activity Number</td><td>${d.activityNo || "N/A"}</td></tr>
        <tr><td class="label">Coordinator</td><td>${d.coordinator || "N/A"}</td></tr>
        <tr><td class="label">Nature of Activity</td><td>${d.nature || "N/A"}</td></tr>
        <tr><td class="label">Type of Activity</td><td>${d.type || "N/A"}</td></tr>

        ${subsHTML}

        <!-- 🔹 OVERVIEW FIELDS -->
  <tr><td class="label">Details of Programme</td><td>${d.overviewDetails || "N/A"}</td></tr>
  <tr><td class="label">Objectives of the Event</td><td>${d.overviewObjectives || "N/A"}</td></tr>
  <tr><td class="label">Outcome of the Event</td><td>${d.overviewOutcome || "N/A"}</td></tr>

        <tr><td class="label">Objectives</td><td>${d.objectives || "N/A"}</td></tr>
      </table>
    </div>
    `;

    const reportDiv = document.getElementById("report");
    
    if (reportDiv) {
      reportDiv.innerHTML = reportHTML;
    }

    /* 🔹 AUTO PDF DOWNLOAD */
    if (action === "download" && typeof html2pdf !== "undefined") {
      html2pdf()
        .set({
          margin: 10,
          filename: `${d.activity}_Report.pdf`,
          html2canvas: { scale: 2 },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
        })
        .from(document.getElementById("pdf"))
        .save()
        .then(() => localStorage.removeItem("action"));
    }

  } catch (error) {
    console.error("Error loading activity:", error);
    alert("Error loading activity: " + error.message);
    location.href = "activities.html";
  }
}

// Load report on page load
document.addEventListener("DOMContentLoaded", loadActivityReport);

// Export functions for use in report_form.html
export {
  uploadPendingFiles,
  updateSubActivitiesWithUploads,
  validateAndPrepareFile,
  MAX_ATTENDANCE_SIZE,
  MAX_BROCHURE_SIZE,
  ALLOWED_TYPES
};
// ===== FIREBASE IMPORTS =====
import { db, storage, auth } from "./firebase/firebase.js";
import { collection, getDocs, doc, deleteDoc, setDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// ===== FIREBASE HELPERS =====
async function getActivities() {
  try {
    const querySnapshot = await getDocs(collection(db, "activities"));
    const activities = [];

    querySnapshot.forEach((docSnap) => {
      activities.push({
        id: docSnap.id,
        ...docSnap.data()
      });
    });

    return activities;
  } catch (error) {
    console.error("Error fetching activities:", error);
    return [];
  }
}

async function deleteActivity(activityId) {
  try {
    await deleteDoc(doc(db, "activities", activityId));
    return true;
  } catch (error) {
    console.error("Error deleting activity:", error);
    return false;
  }
}

// ===== FILE UPLOAD HELPERS =====
const MAX_ATTENDANCE_SIZE = 2 * 1024 * 1024; // 2MB
const MAX_BROCHURE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf', 'image/webp'];

/**
 * Compress image client-side before upload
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

        if (width > 2000 || height > 2000) {
          const scale = Math.min(2000 / width, 2000 / height);
          width *= scale;
          height *= scale;
        }

        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);

        canvas.toBlob((blob) => {
          resolve(
            new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            })
          );
        }, 'image/jpeg', 0.75);
      };

      img.onerror = reject;
    };

    reader.onerror = reject;
  });
}

/**
 * Validate and compress file for upload
 */
async function validateAndPrepareFile(file, fieldType) {
  if (!file) return null;

  const maxSize =
    fieldType === 'attendance'
      ? MAX_ATTENDANCE_SIZE
      : MAX_BROCHURE_SIZE;

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(
      `Invalid file type: ${file.type}. Allowed: JPEG, PNG, PDF, WebP`
    );
  }

  let processedFile = file;

  if (file.type.startsWith('image/')) {
    processedFile = await compressImage(file);
  }

  if (processedFile.size > maxSize) {
    const maxMB = maxSize / (1024 * 1024);
    throw new Error(
      `File too large (${fieldType}). Max: ${maxMB}MB. Got: ${(processedFile.size / (1024 * 1024)).toFixed(2)}MB`
    );
  }

  return processedFile;
}

/**
 * Upload file to Firebase Storage and return metadata
 */
async function uploadFileToStorage(file, activityId, subActivityIndex, fieldType) {
  if (!file) return null;

  const timestamp = Date.now();
  const fileExt = file.name.split('.').pop().toLowerCase();

  const fileName =
    `activity_${activityId}_sub${subActivityIndex}_${fieldType}_${timestamp}.${fileExt}`;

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
 * Upload all pending files for an activity
 */
async function uploadPendingFiles(activityId, pendingUploads) {
  if (!pendingUploads || pendingUploads.length === 0) return [];

  const uploadedMetadata = [];

  for (const upload of pendingUploads) {
    try {
      const processed = await validateAndPrepareFile(
        upload.file,
        upload.field
      );

      if (processed) {
        const metadata = await uploadFileToStorage(
          processed,
          activityId,
          upload.subIndex,
          upload.field
        );

        uploadedMetadata.push({
          subIndex: upload.subIndex,
          field: upload.field,
          metadata: metadata
        });

        console.log(
          `✓ Uploaded ${upload.field} for sub-activity ${upload.subIndex}`
        );
      }
    } catch (error) {
      console.error(
        `✗ Upload failed for ${upload.field}:`,
        error.message
      );
      throw error;
    }
  }

  return uploadedMetadata;
}

/**
 * Save activity data to Firestore with file uploads
 */
async function saveActivityWithUploads(activityData, pendingUploads) {
  try {

    let activityId = activityData.id;

    // ===== CREATE =====
    if (!activityId) {
      const newDocRef = doc(collection(db, "activities"));
      activityId = newDocRef.id;

      await setDoc(newDocRef, {
        ...activityData,
        id: activityId, // ✅ FIX: store ID inside document
        createdAt: new Date().toISOString()
      });
    }

    // ===== UPDATE =====
    else {
      await updateDoc(doc(db, "activities", activityId), activityData);
    }

    // ===== FILE UPLOAD =====
    if (pendingUploads && pendingUploads.length > 0) {

      const uploadedMetadata =
        await uploadPendingFiles(activityId, pendingUploads);

      const updatedSubs = [...(activityData.subs || [])];

      for (const meta of uploadedMetadata) {
        if (updatedSubs[meta.subIndex]) {
          if (!updatedSubs[meta.subIndex].uploads) {
            updatedSubs[meta.subIndex].uploads = {};
          }

          updatedSubs[meta.subIndex].uploads[meta.field] =
            meta.metadata;
        }
      }

      await updateDoc(
        doc(db, "activities", activityId),
        { subs: updatedSubs }
      );
    }

    return activityId;

  } catch (error) {
    console.error("Error saving activity with uploads:", error);
    throw error;
  }
}

// ===== STATUS =====
function getStatus(date) {
  const today = new Date().toISOString().split("T")[0];

  if (date < today) return "completed";
  if (date === today) return "ongoing";
  return "upcoming";
}

// ===== EXPORTS =====
export {
  getActivities,
  deleteActivity,
  saveActivityWithUploads,
  getStatus
};

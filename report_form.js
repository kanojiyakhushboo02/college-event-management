import { initializeApp } 
from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";

import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  getDoc,
  doc, 
  updateDoc 
} 
from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { 
  getAuth, 
  onAuthStateChanged 
} 
from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyApyAk5UTAACZ3DWc36hpXyUSRSbUQN6co",
  authDomain: "college-event-management-9edb5.firebaseapp.com",
  projectId: "college-event-management-9edb5",
  storageBucket: "college-event-management-9edb5.firebasestorage.app",
  messagingSenderId: "621348942920",
  appId: "1:621348942920:web:9b217bc328bdd8a202947d"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

let isFinalSave = false;
let loggedInEmail = "";

document.addEventListener("DOMContentLoaded", () => {

  onAuthStateChanged(auth, async (user) => {

const activityDocId = localStorage.getItem("activityDocId");
if(!activityDocId) return;
try {

  const docSnap = await getDoc(doc(db,"activities",activityDocId));

  if(!docSnap.exists()) return;

  const data = docSnap.data();

  document.getElementById("dept").value = data.dept || "";
  document.getElementById("activityName").value = data.activity || "";
  document.getElementById("year").value = data.year || "";
  document.getElementById("naacMain").value = data.naacMain || "";
document.getElementById("naacSub1").value = data.naacSub1 || "";
document.getElementById("naacSub2").value = data.naacSub2 || "";
  document.getElementById("activityNo").value = data.activityNo || "";
  document.getElementById("coordinator").value = data.coordinator || "";
  document.getElementById("staff").value = data.staff || "";
  document.getElementById("collab").value = data.collab || "";
  document.getElementById("fund").value = data.fund || "";
  document.getElementById("nature").value = data.nature || "";
  document.getElementById("type").value = data.type || "";
  document.getElementById("mainTotal").value = data.mainTotal || "";
  document.getElementById("mainSW").value = data.mainSW || "";
  document.getElementById("mainSO").value = data.mainSO || "";
  document.getElementById("mainFW").value = data.mainFW || "";
  document.getElementById("mainFO").value = data.mainFO || "";
  document.getElementById("headName").value = data.headName || "";
  document.getElementById("firstDate").value = data.firstDate || "";
  document.getElementById("reDate1").value = data.reDate1 || "";
  document.getElementById("reDate2").value = data.reDate2 || "";

  const editSubIndex = localStorage.getItem("editSubIndex");

if(editSubIndex !== null && data.subs){

    const sub = data.subs[editSubIndex];

    addSub();  // create sub box

    const box = document.querySelector(".sub-box");

    box.querySelectorAll("[data-field]").forEach(el=>{
        el.value = sub[el.dataset.field] || "";
    });

    box.querySelectorAll("input[name^='level_']").forEach(r=>{
        if(r.value === sub.level){
            r.checked = true;
        }
    });

    box.querySelectorAll("input[name^='ctype_']").forEach(r=>{
        if(r.value === sub.ctype){
            r.checked = true;
        }
    });
}

if(data.subs && data.subs.length > 0){

  data.subs.forEach((sub)=>{

    addSub(); // create new sub box

    const boxes = document.querySelectorAll(".sub-box");
    const box = boxes[boxes.length - 1];

    box.querySelectorAll("[data-field]").forEach(el=>{
      el.value = sub[el.dataset.field] || "";
    });

    box.querySelectorAll("input[name^='level_']").forEach(r=>{
      if(r.value === sub.level){
        r.checked = true;
      }
    });

    box.querySelectorAll("input[name^='ctype_']").forEach(r=>{
      if(r.value === sub.ctype){
        r.checked = true;
      }
    });

  });

}

} catch(error){
  console.error(error);
}
  });

});

 window.openSaved = function(){
  window.location.href = "saved_activities.html";
}




window.skipSub = function(){
  document.getElementById("subQuestion").style.display="none";
}

 
  
window.addSub = function(){
  document.getElementById("subQuestion").style.display="none";
  document.getElementById("addMoreBox").style.display="block";

  const uid = Date.now();
  const subCount = document.querySelectorAll(".sub-box").length + 1;

  const box=document.createElement("div");
  box.className="sub-box";
  box.style.position="relative";

  box.innerHTML=`
  <h3 style="color:#1e40af;margin-top:0;">
Sub Activity ${subCount}
</h3>
<button
onclick="this.parentElement.remove()"
style="
position:absolute;
top:10px;
right:10px;
background:#ef4444;
color:white;
border:none;
padding:4px 10px;
border-radius:6px;
font-size:12px;
cursor:pointer;
">
Delete
</button>



<button type="button" class="collapsible-btn" onclick="toggleSection(this)">Programme Details ▼</button>
<div class="collapsible-content">
   
<label>Date of Event *</label>
<input type="date" data-field="date" required>

<label>Title of Session *</label>
<input data-field="title" required>

<label>Resource Person *</label>

<input data-field="resource" required>

<label>Programme Details *</label>
<textarea data-field="details" required></textarea>

<label>Objective *</label>
<textarea data-field="objective" required></textarea>

<label>Outcome *</label>
<textarea data-field="out" required></textarea>

<label><b>Level of competition</b></label>
<label><input type="radio" name="level_${uid}" value="Inter-Collegiate"> Inter-Collegiate</label>
<label><input type="radio" name="level_${uid}" value="Intra-Collegiate"> Intra-Collegiate</label>
<label><input type="radio" name="level_${uid}" value="Intra-Departmental"> Intra-Departmental</label>

<label><b>Type of competition</b></label>
<label><input type="radio" name="ctype_${uid}" value="Essay"> Essay</label>
<label><input type="radio" name="ctype_${uid}" value="Quiz"> Quiz</label>
<label><input type="radio" name="ctype_${uid}" value="Debate"> Debate</label>
<label><input type="radio" name="ctype_${uid}" value="Poster"> Poster</label>
<label><input type="radio" name="ctype_${uid}" value="Painting"> Painting</label>
<label><input type="radio" name="ctype_${uid}" value="Other"> Any Other</label>


<label>Competition Topic</label>
<input data-field="compTopic">

<label>Name of the Judges (if any)</label>
<input data-field="judges">

<h4>Total Number of Participants (Competition)</h4>

<label>Students within college</label>
<input type="number" data-field="compSW" min="0">

<label>Students from other colleges</label>
<input type="number" data-field="compSO" min="0">

<label>Staff within college</label>
<input type="number" data-field="compFW" min="0">

<label>Staff from other colleges</label>
<input type="number" data-field="compFO" min="0">

<h4>Name of Winners</h4>

<label>First</label>
<input data-field="winner1">

<label>Second</label>
<input data-field="winner2">

<label>Third</label>
<input data-field="winner3">


</div>
<button type="button" class="collapsible-btn" onclick="toggleSection(this)">Visit ▼</button>
<div class="collapsible-content">

<label>Visit Type</label>
<input data-field="visitType">

<label>Place Visited</label>
<input data-field="visitPlace">

<label>Students within college</label>
<input type="number" data-field="visitSW" min="0">

<label>Students from other colleges</label>
<input type="number" data-field="visitSO" min="0">

<label>Staff within college</label>
<input type="number" data-field="visitFW" min="0">

<label>Staff from other colleges</label>
<input type="number" data-field="visitFO" min="0">
</div>

<button type="button" class="collapsible-btn" onclick="toggleSection(this)">Other Activity ▼</button>
<div class="collapsible-content">

<label>Description</label>
<textarea data-field="desc"></textarea>

<label>Students within college</label>
<input type="number" data-field="otherSW" min="0">
  
<label>Students from other colleges</label>
<input type="number" data-field="otherSO" min="0">

<label>Staff within college</label>
<input type="number" data-field="otherFW" min="0">

<label>Staff from other colleges</label>
<input type="number" data-field="otherFO" min="0">
</div>
<button type="button" class="collapsible-btn" onclick="toggleSection(this)">Proofs & Documents ▼</button>
<div class="collapsible-content">

<table style="width:100%; border-collapse:collapse; margin-top:10px;">
<tr>
<td style="border:1px solid #000; padding:8px;">Attendance list</td>
<td style="border:1px solid #000; padding:8px;">
<input type="file" id="proof_attendance_${uid}">
</td>
</tr>

<tr>
<td style="border:1px solid #000; padding:8px;">Certificate</td>
<td style="border:1px solid #000; padding:8px;">
<input type="file" id="proof_certificate_${uid}">
</td>
</tr>

<tr>
<td style="border:1px solid #000; padding:8px;">Action geotag photos</td>
<td style="border:1px solid #000; padding:8px;">
<input type="file" id="proof_geotag_${uid}">
</td>
</tr>

<tr>
<td style="border:1px solid #000; padding:8px;">Poster</td>
<td style="border:1px solid #000; padding:8px;">
<input type="file" id="proof_poster_${uid}">
</td>
</tr>

<tr>
<td style="border:1px solid #000; padding:8px;">Brochure</td>
<td style="border:1px solid #000; padding:8px;">
<input type="file" id="proof_brochure_${uid}">
</td>
</tr>

<tr>
<td style="border:1px solid #000; padding:8px;">Name of participants in competitions</td>
<td style="border:1px solid #000; padding:8px;">
<input type="file" id="proof_participants_${uid}">
</td>
</tr>
</table>
</div>
`;

document.getElementById("subs").appendChild(box);
box.scrollIntoView({behavior:"smooth"});
}




//SAVE ACTIVITYT 
window.saveActivity = async function(){

  isFinalSave = true;

  const activityDocId = localStorage.getItem("activityDocId");

  // ✅ STEP 3 — NAAC CRITERION VALIDATION
  const mainNaac = document.getElementById("naacMain").value.trim();
  const subNaac1 = document.getElementById("naacSub1").value.trim();
  const subNaac2 = document.getElementById("naacSub2").value.trim();

  const pattern = /^\d+(\.\d+){0,2}$/;

  if(!pattern.test(mainNaac)){
    alert("Main NAAC Criterion is required and invalid");
    return;
  }

  if(subNaac1 && !pattern.test(subNaac1)){
    alert("Sub-Criterion 1 format is invalid");
    return;
  }

  if(subNaac2 && !pattern.test(subNaac2)){
    alert("Sub-Criterion 2 format is invalid");
    return;
  }

  const yearPattern = /^\d{4}-\d{4}$/;

if(!yearPattern.test(document.getElementById("year").value)){
  alert("Year must be like 2025-2026");
  return;
}

  // 🔹 Create main data object AFTER validation
  let data = {
    dept: document.getElementById("dept").value,
    activity: document.getElementById("activityName").value,
    year: document.getElementById("year").value,

    // ✅ NEW NAAC STRUCTURE
    naacMain: mainNaac,
    naacSub1: subNaac1 || null,
    naacSub2: subNaac2 || null,

    activityNo: document.getElementById("activityNo").value,
    coordinator: document.getElementById("coordinator").value,
    staff: document.getElementById("staff").value,
    collab: document.getElementById("collab").value,
    fund: document.getElementById("fund").value,
    nature: document.getElementById("nature").value,
    type: document.getElementById("type").value,
    mainTotal: document.getElementById("mainTotal").value,
    mainSW: document.getElementById("mainSW").value,
    mainSO: document.getElementById("mainSO").value,
    mainFW: document.getElementById("mainFW").value,
    mainFO: document.getElementById("mainFO").value,
    headName: document.getElementById("headName").value,
    firstDate: document.getElementById("firstDate").value,
    reDate1: document.getElementById("reDate1").value,
    reDate2: document.getElementById("reDate2").value,
    status: "Pending",
    teacherEmail: auth.currentUser ? auth.currentUser.email : "",
    createdAt: new Date().toISOString()
  };

// Collect ALL sub activities
const subBoxes = document.querySelectorAll(".sub-box");
let allSubs = [];

subBoxes.forEach(box => {

  let subData = {};

  box.querySelectorAll("[data-field]").forEach(el=>{
    subData[el.dataset.field] = el.value;
  });

  box.querySelectorAll("input[name^='level_']").forEach(r=>{
    if(r.checked) subData.level = r.value;
  });

  box.querySelectorAll("input[name^='ctype_']").forEach(r=>{
    if(r.checked) subData.ctype = r.value;
  });

  allSubs.push(subData);

});

// Attach subs to main data
if(allSubs.length > 0){
  data.subs = allSubs;
}

try {

 if(activityDocId){

  const ref = doc(db,"activities",activityDocId);
  const snap = await getDoc(ref);

  if(snap.exists()){
    await updateDoc(ref, data);
  } else {
    await addDoc(collection(db,"activities"), data);
  }
 
} else {

  await addDoc(collection(db,"activities"), data);

}

  localStorage.removeItem("activityDocId");
  localStorage.removeItem("editSubIndex");

  alert("Saved Successfully");
  window.location = "saved_activities.html";

} catch(error){
  console.error("Save error:", error);
  alert("Error saving activity");
}
};
 
  

//draft section 
async function saveDraft(){

  const activityName = document.getElementById("activityName").value.trim();
  const dept = document.getElementById("dept").value.trim();

  if(activityName === "" && dept === "") return;

  const activityDocId = localStorage.getItem("activityDocId");

  const draftData = {
    dept: dept,
    activity: activityName,
    year: document.getElementById("year").value,
    naacMain: document.getElementById("naacMain").value,
naacSub1: document.getElementById("naacSub1").value || null,
naacSub2: document.getElementById("naacSub2").value || null,
    activityNo: document.getElementById("activityNo").value,
    coordinator: document.getElementById("coordinator").value,
    staff: document.getElementById("staff").value,
    collab: document.getElementById("collab").value,
    fund: document.getElementById("fund").value,
    nature: document.getElementById("nature").value,
    type: document.getElementById("type").value,
    mainTotal: document.getElementById("mainTotal").value,
    mainSW: document.getElementById("mainSW").value,
    mainSO: document.getElementById("mainSO").value,
    mainFW: document.getElementById("mainFW").value,
    mainFO: document.getElementById("mainFO").value,
    headName: document.getElementById("headName").value,
    firstDate: document.getElementById("firstDate").value,
    reDate1: document.getElementById("reDate1").value,
    reDate2: document.getElementById("reDate2").value,
    status: "draft",
    teacherEmail: auth.currentUser ? auth.currentUser.email : ""
  };

  try{

    if(activityDocId){
      await updateDoc(doc(db,"activities",activityDocId), draftData);
    } else {
      const newDoc = await addDoc(collection(db,"activities"), draftData);
      localStorage.setItem("activityDocId", newDoc.id);
    }

  }catch(e){
    console.error("Draft save error:", e);
  }
}


setInterval(() => {

  const activityDocId = localStorage.getItem("activityDocId");

  // if(!isFinalSave && !activityDocId){
  //   saveDraft();
  // }
  if(!isFinalSave){
   saveDraft();
}

}, 5000);

window.toggleSection = function(btn){
  btn.classList.toggle("active");
  const content = btn.nextElementSibling;
  content.style.display = content.style.display === "block" ? "none" : "block";
}

window.toggleOtherInput = function(selectId, boxId){
  const select = document.getElementById(selectId);
  const box = document.getElementById(boxId);

  if(select.value === "Other"){
    box.style.display = "block";
  } else {
    box.style.display = "none";
  }
}

function setAcademicYear(){

  const yearInput = document.getElementById("year");

  // DO NOT override if already filled
  if(yearInput.value !== "") return;

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  let startYear, endYear;

  if(month >= 5){
    startYear = year;
    endYear = year + 1;
  }else{
    startYear = year - 1;
    endYear = year;
  }

yearInput.value = `${startYear}-${endYear}`;
}

document.querySelectorAll("input[type='number']").forEach(input=>{
  input.addEventListener("input", function(){
    this.value = this.value.replace(/[^0-9]/g,'');
  });
});


window.validateCriterion = function(input, errorId){

  const pattern = /^\d+(\.\d+){0,2}$/;
  const error = document.getElementById(errorId);

  if(input.value === ""){
    error.style.display = "none";
    return;
  }

  if(pattern.test(input.value)){
    error.style.display = "none";
  } else {
    error.style.display = "block";
  }

}
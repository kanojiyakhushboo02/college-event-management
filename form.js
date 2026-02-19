// This file contains form utilities for activity forms
// Main form saving is now handled in report.html with Firebase Firestore

import { db, storage } from "./firebase/firebase.js";
import { collection, addDoc, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

async function saveActivity() {
  const activityData = {
    // Main Activity
    dept: document.getElementById("dept").value,
    activity: document.getElementById("activity").value,
    year: document.getElementById("year").value,
    naac: document.getElementById("naac").value,
    activityNo: document.getElementById("activityNo").value,
    coordinator: document.getElementById("coordinator").value,
    staff: document.getElementById("staff").value,
    collab: document.querySelector("input[name='collab']:checked")?.value || "",
    fund: document.querySelector("input[name='fund']:checked")?.value || "",
    nature: document.querySelector("input[name='nature']:checked")?.value || "",
    type: document.querySelector("input[name='type']:checked")?.value || "",
    objectives: document.getElementById("objectives").value,

    // Sub Activities
    subs: [...document.querySelectorAll(".sub-box")].map(box => ({
      type: box.querySelector(".s_type").value,
      date: box.querySelector(".s_date").value,
      title: box.querySelector(".s_title").value,
      resource: box.querySelector(".s_resource").value,
      sw: box.querySelector(".s_sw").value,
      so: box.querySelector(".s_so").value,
      fw: box.querySelector(".s_fw").value,
      fo: box.querySelector(".s_fo").value,
      total: box.querySelector(".s_total").value,
      desc: box.querySelector(".s_desc").value,
      out: box.querySelector(".s_out").value,
      w1: box.querySelector(".s_w1").value,
      w2: box.querySelector(".s_w2").value,
      w3: box.querySelector(".s_w3").value
    })),

    // Proofs & Documents
    proofs: [...document.querySelectorAll(".proof:checked")].map(p => p.value),
    
    createdAt: new Date().toISOString()
  };

  try {
    // Save to Firestore
    const docRef = await addDoc(collection(db, "activities"), activityData);
    localStorage.setItem("activityId", docRef.id);
    alert("Activity Saved Successfully!");
    return docRef.id;
  } catch (error) {
    console.error("Error saving activity:", error);
    alert("Error saving activity: " + error.message);
    return null;
  }
}

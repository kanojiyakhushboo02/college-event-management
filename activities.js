import { db } from "./firebase/firebase.js";
import { deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getActivities } from "./data.js";

let activities = [];

async function loadActivities() {
  activities = await getActivities();
  const rows = document.getElementById("rows");
  
  if (!rows) return; // Only run if table rows exist
  
  rows.innerHTML = "";

  activities.forEach((a) => {
    rows.innerHTML += `
      <tr>
        <td>
          <b>${a.activity}</b><br>
          ${a.dept} (${a.year})<br>
          <small>Status: ${a.status || "N/A"}</small>
        </td>
        <td class="action-group">
          <button onclick="openReport('${a.id}', 'view')">View</button>
          <button onclick="openReport('${a.id}', 'download')">Download</button>
          <button class="delete-btn" onclick="del('${a.id}')">Delete</button>
        </td>
      </tr>
    `;
  });
}

window.openReport = function(activityId, action) {
  localStorage.setItem("activityId", activityId);
  localStorage.setItem("action", action);
  location.href = "report.html";
};

window.del = async function(activityId) {
  if (confirm("Delete this activity?")) {
    try {
      await deleteDoc(doc(db, "activities", activityId));
      location.reload();
    } catch (error) {
      console.error("Error deleting activity:", error);
      alert("Error deleting activity");
    }
  }
};

// Load activities on page load
document.addEventListener("DOMContentLoaded", loadActivities);


//go back
document.getElementById("backBtn").addEventListener("click", () => {
  window.history.back();
});

document.addEventListener("DOMContentLoaded", () => {
  const events = getEvents();
  const container = document.getElementById("activities");
  container.innerHTML = "";

  events.forEach(event => {
    const status = getStatus(event.date);

    container.innerHTML += `
      <div class="event-card">
        <h3>${event.name}</h3>
        <p><b>Dept:</b> ${event.department}</p>
        <p><b>Coordinator:</b> ${event.coordinator}</p>
        <p><b>Date:</b> ${event.date}</p>
        <p><b>Status:</b> ${status}</p>
      </div>
    `;
  });
});

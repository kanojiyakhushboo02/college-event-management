const list = getActivities();
const rows = document.getElementById("rows");

rows.innerHTML = "";

list.forEach((a, i) => {
  rows.innerHTML += `
    <tr>
      <td>
        <b>${a.activity}</b><br>
        ${a.dept} (${a.year})<br>
        <small>Status: ${a.status}</small>
      </td>
      <td class="action-group">
        <button onclick="openReport(${i}, 'view')">View</button>
        <button onclick="openReport(${i}, 'download')">Download</button>
        <button class="delete-btn" onclick="del(${i})">Delete</button>
      </td>
    </tr>
  `;
});

function openReport(i, action) {
  localStorage.setItem("current", i);
  localStorage.setItem("action", action);
  location.href = "report.html";
}

function del(i) {
  if (confirm("Delete this activity?")) {
    list.splice(i, 1);
    saveActivities(list);
    location.reload();
  }
}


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




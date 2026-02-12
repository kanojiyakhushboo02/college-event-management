// const list = getActivities();
// const index = localStorage.getItem("current");
// const action = localStorage.getItem("action");

// if (!list[index]) {
//   alert("No activity selected");
//   location.href = "activities.html";
// }

// const d = list[index];


const list = JSON.parse(localStorage.getItem("activities") || "[]");
const index = localStorage.getItem("current");
const action = localStorage.getItem("action");

if(index === null || !list[index]){
  alert("No activity selected");
  location.href = "activities.html";
}

const d = list[index];

/* 🔹 SUB ACTIVITIES */
const subsHTML = (d.subs && d.subs.length)
  ? d.subs.map((s,i)=>`
      <tr>
        <td class="label">Sub Activity ${i + 1}</td>
        <td>
          <b>${s.name || "N/A"}</b><br>
          Total Participants: ${s.participants || "N/A"}
        </td>
      </tr>
    `).join("")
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
    <tr><td class="label">Department</td><td>${d.dept}</td></tr>
    <tr><td class="label">Name of the Activity</td><td>${d.activity}</td></tr>
    <tr><td class="label">Academic Year</td><td>${d.year}</td></tr>
    <tr><td class="label">Date</td><td>${d.date}</td></tr>
    <tr><td class="label">Coordinator</td><td>${d.coord}</td></tr>
    <tr><td class="label">Nature of Activity</td><td>${d.nature.join(", ") || "N/A"}</td></tr>
    <tr><td class="label">Type of Activity</td><td>${d.type.join(", ") || "N/A"}</td></tr>

    ${subsHTML}

    <tr><td class="label">Overview</td><td>${d.overview}</td></tr>
    <tr><td class="label">Objectives</td><td>${d.objectives}</td></tr>
    <tr><td class="label">Outcomes</td><td>${d.outcomes}</td></tr>
  </table>
</div>
`;

document.getElementById("report").innerHTML = reportHTML;

/* 🔹 AUTO PDF DOWNLOAD */
if(action === "download"){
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



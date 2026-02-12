function saveActivity(){

  const activityData = {
    id: Date.now(),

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
    proofs: [...document.querySelectorAll(".proof:checked")]
              .map(p => p.value)
  };

  let all = JSON.parse(localStorage.getItem("activities") || "[]");
  all.push(activityData);
  localStorage.setItem("activities", JSON.stringify(all));

  alert("Activity Saved Successfully!");
}




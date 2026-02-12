// ===== STORAGE HELPERS =====
function getActivities() {
  return JSON.parse(localStorage.getItem("activities")) || [];
}

function saveActivities(list) {
  localStorage.setItem("activities", JSON.stringify(list));
}

// ===== STATUS =====
function getStatus(date) {
  const today = new Date().toISOString().split("T")[0];
  if (date < today) return "completed";
  if (date === today) return "ongoing";
  return "upcoming";
}



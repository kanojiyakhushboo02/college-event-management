function createCard(a) {
  return `
    <div class="event-card" onclick="openEvent(${a.id})">
      <h3>${a.activity}</h3>
      <p><b>Dept:</b> ${a.dept}</p>
      <p><b>Date:</b> ${a.date}</p>
      <span class="badge ${a.status}">
        ${a.status.toUpperCase()}
      </span>
    </div>
  `;
}

function renderHomeEvents() {
  const list = getActivities();
  const limits = { upcoming: 0, ongoing: 0, completed: 0 };

  list.forEach(a => {
    if (limits[a.status] < 3) {
      const box = document.getElementById(`${a.status}-events`);
      if (box) {
        box.innerHTML += createCard(a);
        limits[a.status]++;
      }
    }
  });
}

// Call the function to render events on page load
document.addEventListener("DOMContentLoaded", () => {
  renderHomeEvents();

  // ===== AUTO SLIDER =====
  let index = 0;
  const slides = document.querySelector(".slides");
  if (slides) {
    const total = slides.children.length;
    setInterval(() => {
      index = (index + 1) % total;
      slides.style.transform = `translateX(-${index * 100}%)`;
    }, 4000);
  }
});

// ===== OPEN EVENT =====
function openEvent(id) {
  localStorage.setItem("eventId", id);
  window.location.href = "views/event.html";
}


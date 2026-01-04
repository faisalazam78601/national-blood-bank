/* =========================
   GLOBAL DATA (Demo / Local)
========================= */

// Demo hospital data
const hospitals = [
  {
    name: "City Hospital",
    city: "Karachi",
    email: "admin@cityhospital.com",
    password: "admin123",
    stock: {
      "A+": 45, "A-": 12, "B+": 38, "B-": 8,
      "AB+": 15, "AB-": 5, "O+": 52, "O-": 10
    }
  },
  {
    name: "National Medical Center",
    city: "Lahore",
    email: "admin@hospital.com",
    password: "admin123",
    stock: {
      "A+": 10, "A-": 4, "B+": 6, "B-": 2,
      "AB+": 3, "AB-": 1, "O+": 8, "O-": 0
    }
  }
];

let loggedInHospital = null;

/* =========================
   TAB SWITCHING
========================= */

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));

    btn.classList.add("active");
    document.getElementById(`${btn.dataset.tab}-tab`).classList.add("active");
  });
});

/* =========================
   TOAST NOTIFICATION
========================= */

function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `toast show ${type}`;

  setTimeout(() => {
    toast.className = "toast";
  }, 3000);
}

/* =========================
   SEARCH BLOOD
========================= */

document.getElementById("search-form").addEventListener("submit", e => {
  e.preventDefault();

  const city = document.getElementById("search-city").value.toLowerCase();
  const bloodGroup = document.getElementById("search-blood-group").value;

  const results = hospitals.filter(h =>
    h.city.toLowerCase().includes(city) &&
    h.stock[bloodGroup] > 0
  );

  renderResults(results, bloodGroup);
});

function renderResults(results, bloodGroup) {
  const container = document.getElementById("search-results");
  container.innerHTML = "";

  if (results.length === 0) {
    container.innerHTML = `<div class="no-results">No hospitals found</div>`;
    return;
  }

  const grid = document.createElement("div");
  grid.className = "results-grid";

  results.forEach(h => {
    const card = document.createElement("div");
    card.className = "hospital-card";

    card.innerHTML = `
      <div class="hospital-card-header">
        <div class="hospital-card-title">
          <i class="fas fa-hospital"></i> ${h.name}
        </div>
        <span class="badge badge-success">Available</span>
      </div>
      <div class="hospital-card-content">
        <div class="hospital-info">
          <i class="fas fa-map-marker-alt"></i> ${h.city}
        </div>
        <div class="requested-stock">
          <span class="blood-group-label">${bloodGroup}</span> :
          <span class="units-value">${h.stock[bloodGroup]} units</span>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });

  container.appendChild(grid);
}

/* =========================
   DONOR REGISTRATION
========================= */

document.getElementById("donor-form").addEventListener("submit", e => {
  e.preventDefault();
  showToast("Thank you for registering as a donor ❤️");
  e.target.reset();
});

/* =========================
   HOSPITAL LOGIN
========================= */

document.getElementById("login-form").addEventListener("submit", e => {
  e.preventDefault();

  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  const hospital = hospitals.find(
    h => h.email === email && h.password === password
  );

  if (!hospital) {
    showToast("Invalid login credentials", "error");
    return;
  }

  loggedInHospital = hospital;
  document.getElementById("login-section").style.display = "none";
  document.getElementById("dashboard-section").style.display = "block";
  document.getElementById("hospital-name").textContent = hospital.name;

  loadInventory();
  updateStats();
  showToast("Login successful");
});

/* =========================
   LOGOUT
========================= */

document.getElementById("logout-btn").addEventListener("click", () => {
  loggedInHospital = null;
  document.getElementById("dashboard-section").style.display = "none";
  document.getElementById("login-section").style.display = "block";
});

/* =========================
   INVENTORY MANAGEMENT
========================= */

function loadInventory() {
  for (let group in loggedInHospital.stock) {
    const id = "stock-" + group.toLowerCase().replace("+", "-plus").replace("-", "-minus");
    document.getElementById(id).value = loggedInHospital.stock[group];
  }
}

document.getElementById("inventory-form").addEventListener("submit", e => {
  e.preventDefault();

  for (let group in loggedInHospital.stock) {
    const id = "stock-" + group.toLowerCase().replace("+", "-plus").replace("-", "-minus");
    loggedInHospital.stock[group] = parseInt(document.getElementById(id).value);
  }

  updateStats();
  showToast("Inventory updated successfully");
});

/* =========================
   STATS
========================= */

function updateStats() {
  const statsGrid = document.getElementById("stats-grid");
  statsGrid.innerHTML = "";

  let total = 0, low = 0, out = 0;

  Object.values(loggedInHospital.stock).forEach(v => {
    total += v;
    if (v === 0) out++;
    else if (v < 10) low++;
  });

  const stats = [
    { label: "Total Units", value: total, class: "total" },
    { label: "Low Stock", value: low, class: "low-stock" },
    { label: "Out of Stock", value: out, class: "out-of-stock" }
  ];

  stats.forEach(s => {
    const div = document.createElement("div");
    div.className = `stat-card ${s.class}`;
    div.innerHTML = `
      <div class="stat-value">${s.value}</div>
      <div class="stat-label">${s.label}</div>
    `;
    statsGrid.appendChild(div);
  });
}

/* =========================
   UI HELPERS
========================= */

function toggleMenu() {
  document.getElementById("navLinks")?.classList.toggle("show");
}

function toggleTheme() {
  let body = document.body;
  let btn = document.getElementById("themeBtn");

  if (body.classList.contains("light")) {
    body.classList.replace("light", "dark");
    btn.innerText = "☀️";
  } else {
    body.classList.replace("dark", "light");
    btn.innerText = "🌙";
  }
}

/* =========================
   BARBER REGISTER
========================= */

function registerBarber() {
  let shop = document.getElementById("shop").value;
  let whatsapp = document.getElementById("whatsapp").value;

  if (!shop || !whatsapp) {
    alert("Fill all details");
    return;
  }

  fetch("http://127.0.0.1:5000/barber/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      shop_name: shop,
      whatsapp: whatsapp
    })
  })
    .then(res => res.json())
    .then(() => {
      alert("Barber Registered Successfully ✅");
      // Phase-1 shortcut: save barberId locally
      localStorage.setItem("barberId", 1);
    });
}

/* =========================
   CUSTOMER BOOKING
========================= */

function bookNow() {
  let name = document.getElementById("name").value;
  let service = document.getElementById("service").value;
  let date = document.getElementById("date").value;
  let time = document.getElementById("time").value;


  let barberId = localStorage.getItem("barberId");
if (!barberId) {
  alert("Please select a barber first");
  return;
}

  if (!name || !date || !time) {
    alert("Fill all details");
    return;
  }

  // 1️⃣ Save booking in backend
  fetch("http://127.0.0.1:5000/book", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, service, date, time })
  })
    .then(res => res.json())
    .then(() => {
      // 2️⃣ Get barber number
      let barberId = localStorage.getItem("barberId") || 1;

      fetch("http://127.0.0.1:5000/barber/" + barberId)
        .then(res => res.json())
        .then(barber => {
          let msg = `Hello Bhaiya,
Booking Request:
Name: ${name}
Service: ${service}
Date: ${date}
Time: ${time}`;

          // 3️⃣ Open WhatsApp
          window.location.href =
            "https://wa.me/" +
            barber.whatsapp +
            "?text=" +
            encodeURIComponent(msg);
        });
    });
}


// Load all barbers on page load
window.onload = loadBarbers;

function loadBarbers() {
  fetch("http://127.0.0.1:5000/barbers")
    .then(res => res.json())
    .then(barbers => {
      let container = document.getElementById("barbers");
      container.innerHTML = "";

      barbers.forEach(barber => {
        let div = document.createElement("div");
        div.className = "barber-card";

        div.innerHTML = `
          <h3>${barber.shop_name}</h3>
          <p>📞 ${barber.whatsapp}</p>
          <button onclick="selectBarber(${barber.id})">
            Select Barber
          </button>
        `;

        container.appendChild(div);
      });
    });
}

function selectBarber(id) {
  localStorage.setItem("barberId", id);
  alert("Barber selected ✅");
}
function signup() {
  let name = document.getElementById("name").value;
  let email = document.getElementById("email").value;
  let password = document.getElementById("password").value;

  fetch("http://127.0.0.1:5000/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.error) {
      alert(data.error);
      return;
    }

    // Signup successful → auto-login the user
    fetch("http://127.0.0.1:5000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    })
      .then(res => res.json())
      .then(loginData => {
        if (loginData.status === "success") {
          localStorage.setItem("user", JSON.stringify(loginData.user));
          localStorage.setItem("lastLoginAt", new Date().toISOString());
          window.location.href = "index.html";
        } else {
          // Fallback: ask user to login manually if auto-login fails
          alert("Signup successful. Please login.");
          window.location.href = "login.html";
        }
      });
  });
}

function login() {
  let email = document.getElementById("email").value;
  let password = document.getElementById("password").value;

  fetch("http://127.0.0.1:5000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.status === "success") {
      localStorage.setItem("user", JSON.stringify(data.user));
      // Store login date/time in browser localStorage
      localStorage.setItem("lastLoginAt", new Date().toISOString());
      window.location.href = "index.html";
    } else {
      alert(data.error);
    }
  });
}

function logout() {
  localStorage.removeItem("user");
  localStorage.removeItem("lastLoginAt");
  window.location.href = "login.html";
}

/* =========================
   SIMPLE AUTH GUARD
   - Only allow main UI pages if user is logged in
========================= */

(function () {
  // Pages that do NOT require login
  const publicPages = ["login.html", "signup.html", ""]; // "" covers some local file openings

  const path = window.location.pathname.split("/").pop();

  // If current page is not public and no user in localStorage → send to login
  if (!publicPages.includes(path)) {
    const user = localStorage.getItem("user");
    if (!user) {
      window.location.href = "login.html";
    }
  }
})();

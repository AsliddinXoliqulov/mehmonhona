function initUsersUI() {
  // Register/setishda ishlatilgan common UI funksiyalarini ko‘p qo‘shimchasiz qayta joylaymiz.
  var menuToggle = document.getElementById("menuToggle");
  var navLinks = document.getElementById("navLinks");
  var themeToggle = document.getElementById("themeToggle");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      navLinks.classList.toggle("open");
    });
  }

  var savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") document.body.classList.add("dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      document.body.classList.toggle("dark");
      localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
    });
  }
}

function renderUsersTable(users) {
  var wrap = document.getElementById("usersTableWrap");
  if (!wrap) return;

  var list = Array.isArray(users) ? users : [];

  if (!list.length) {
    wrap.innerHTML = '<div class="loading-banner">Hozircha foydalanuvchilar yo‘q.</div>';
    return;
  }

  var rows = list
    .map(function (u, idx) {
      var name = u && u.name ? u.name : "—";
      var email = u && u.email ? u.email : "—";
      return "<tr><td>" + (idx + 1) + "</td><td>" + name + "</td><td>" + email + "</td></tr>";
    })
    .join("");

  wrap.innerHTML =
    '<table class="users-table">' +
    "<thead><tr><th>#</th><th>Ism</th><th>Email</th></tr></thead>" +
    "<tbody>" +
    rows +
    "</tbody></table>";
}

function loadUsersTable() {
  var wrap = document.getElementById("usersTableWrap");
  if (!wrap) return;

  wrap.innerHTML = '<div class="loading-banner">Yuklanmoqda...</div>';

  var url = window.Api && typeof window.Api.usersUrl === "function" ? window.Api.usersUrl() : null;
  if (!url) {
    wrap.innerHTML =
      '<div class="loading-banner">Foydalanuvchilar endpoint topilmadi. <code>js/config.js</code> ni tekshiring.</div>';
    return;
  }

  fetch(url)
    .then(function (res) {
      if (!res.ok) throw new Error("users yuklanmadi");
      return res.json();
    })
    .then(function (data) {
      var list = [];
      if (Array.isArray(data)) list = data;
      else if (data && Array.isArray(data.users)) list = data.users;
      else if (data && Array.isArray(data.data)) list = data.data;

      renderUsersTable(list);
    })
    .catch(function () {
      wrap.innerHTML =
        '<div class="loading-banner">Ma’lumot yuklashda xatolik. Internet yoki endpointni tekshiring.</div>';
    });
}

initUsersUI();
if (typeof window.initAuthNav === "function") window.initAuthNav();
loadUsersTable();


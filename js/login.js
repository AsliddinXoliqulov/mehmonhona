function initCommonUI() {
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

function showMessage(el, text, isError) {
  el.textContent = text;
  el.className = "form-message " + (isError ? "form-error" : "form-success");
}

document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var msg = document.getElementById("formMessage");
  var email = document.getElementById("email").value.trim();
  var password = document.getElementById("password").value;

  if (!email || !password) {
    showMessage(msg, "Barcha maydonlarni to‘ldiring.", true);
    return;
  }

  showMessage(msg, "Tekshirilmoqda...", false);

  window.Api.fetchUsersByEmail(email)
    .then(function (data) {
      var list = Array.isArray(data) ? data : [data];
      var user = list.find(function (u) {
        return u && String(u.email).toLowerCase() === email.toLowerCase();
      });
      if (!user || user.password !== password) {
        showMessage(msg, "Email yoki parol noto‘g‘ri.", true);
        return;
      }
      window.AuthSession.setCurrentUser({
        id: user.id,
        name: user.name,
        email: user.email,
      });
      showMessage(msg, "Muvaffaqiyatli! Bosh sahifaga yo‘naltirilmoqdasiz...", false);
      setTimeout(function () {
        window.location.href = "index.html";
      }, 600);
    })
    .catch(function () {
      showMessage(msg, "Server bilan bog‘lanishda xatolik. Internetni tekshiring.", true);
    });
});

initCommonUI();
initAuthNav();

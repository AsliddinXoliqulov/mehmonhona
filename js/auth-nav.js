(function () {
  var STORAGE_KEY = "mx_user";

  function getCurrentUser() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setCurrentUser(user) {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }

  function clearCurrentUser() {
    sessionStorage.removeItem(STORAGE_KEY);
  }

  function initAuthNav() {
    var nav = document.getElementById("navLinks");
    if (!nav) return;

    var user = getCurrentUser();
    var existing = document.getElementById("authNavSlot");
    if (existing) existing.remove();

    // `register.html` va `users.html` sahifalarida nav ichida "Kirish"ni ko‘rsatmaymiz.
    var path = (window.location && window.location.pathname) ? window.location.pathname : "";
    var lowerPath = String(path).toLowerCase();
    var isRegisterPage = lowerPath.indexOf("register.html") !== -1;
    var isUsersPage = lowerPath.indexOf("users.html") !== -1;
    if ((isRegisterPage || isUsersPage) && (!user || !user.email)) return;

    var li = document.createElement("li");
    li.id = "authNavSlot";
    li.className = "auth-nav-slot";

    if (user && user.email) {
      var name = user.name || user.email;
      li.innerHTML =
        '<span class="nav-user">' +
        escapeHtml(name) +
        '</span> <button type="button" class="btn-link nav-logout-btn" id="logoutBtn">Chiqish</button> ';
      nav.insertBefore(li, nav.lastElementChild);
      document.getElementById("logoutBtn").addEventListener("click", function () {
        clearCurrentUser();
        window.location.href = "index.html";
      });
    } else {
      li.innerHTML =
        '<a href="login.html">Kirish</a>';
      nav.insertBefore(li, nav.lastElementChild);
    }
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  window.AuthSession = {
    getCurrentUser: getCurrentUser,
    setCurrentUser: setCurrentUser,
    clearCurrentUser: clearCurrentUser,
  };

  window.initAuthNav = initAuthNav;
})();

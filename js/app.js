function initCommonUI() {
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const themeToggle = document.getElementById("themeToggle");
  const scrollTopBtn = document.getElementById("scrollTopBtn");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
  }

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") document.body.classList.add("dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("dark");
      localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
    });
  }

  if (scrollTopBtn) {
    window.addEventListener("scroll", () => {
      scrollTopBtn.style.display = window.scrollY > 240 ? "block" : "none";
    });
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

function getStars(starCount) {
  return "★".repeat(starCount) + "☆".repeat(5 - starCount);
}

function renderPopularHotels() {
  const popularWrap = document.getElementById("popularHotels");
  if (!popularWrap) return;

  const hotels = window.hotelsData.slice(0, 6);
  popularWrap.innerHTML = hotels
    .map(
      (hotel) => `
    <article class="hotel-card">
      <img src="${hotel.image}" alt="${hotel.name}" />
      <div class="hotel-card-content">
        <div class="hotel-meta">
          <span>${hotel.region}</span>
          <span>${getStars(hotel.stars)}</span>
        </div>
        <h3>${hotel.name}</h3>
        <p>${hotel.description}</p>
        <div class="hotel-meta">
          <strong>$${hotel.price}</strong>
          <a class="btn-primary" href="hotel-detail.html?id=${hotel.id}">Batafsil</a>
        </div>
      </div>
    </article>
  `
    )
    .join("");
}

function renderRegions() {
  const regionsWrap = document.getElementById("regionsList");
  if (!regionsWrap) return;

  const counter = {};
  window.hotelsData.forEach((hotel) => {
    counter[hotel.region] = (counter[hotel.region] || 0) + 1;
  });

  regionsWrap.innerHTML = Object.entries(counter)
    .map(
      ([region, count]) => `
    <article class="region-item">
      <h3>${region}</h3>
      <p>${count} ta mehmonxona</p>
    </article>
  `
    )
    .join("");
}

function showHomeError() {
  const popularWrap = document.getElementById("popularHotels");
  const regionsWrap = document.getElementById("regionsList");
  if (popularWrap) {
    popularWrap.innerHTML =
      '<div class="empty-state"><h3>Yuklashda xatolik</h3><p>MockAPI <code>Products</code> dan ma’lumot kelmadi yoki ro‘yxat bo‘sh. <code>js/config.js</code> dagi URL va MockAPI da yozilgan JSON ni tekshiring.</p></div>';
  }
  if (regionsWrap) regionsWrap.innerHTML = "";
}

initCommonUI();
initAuthNav();

(function loadHotels() {
  const popularWrap = document.getElementById("popularHotels");
  if (popularWrap) {
    popularWrap.innerHTML = '<p class="section-text">Yuklanmoqda...</p>';
  }

  window.Api.fetchHotels()
    .then(function (list) {
      window.hotelsData = list || [];
      if (!window.hotelsData.length) {
        showHomeError();
        return;
      }
      renderPopularHotels();
      renderRegions();
    })
    .catch(function () {
      showHomeError();
    });
})();

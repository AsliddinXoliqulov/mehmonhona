function initCommonUI() {
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const themeToggle = document.getElementById("themeToggle");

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
}

function stars(starCount) {
  return "★".repeat(starCount) + "☆".repeat(5 - starCount);
}

function getHotelIdFromURL() {
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  return Number.isNaN(id) ? null : id;
}

function renderNotFound(container) {
  container.innerHTML = `
    <div class="error-box">
      <h2>Mehmonxona topilmadi</h2>
      <p>URL dagi ID noto'g'ri yoki bunday mehmonxona mavjud emas.</p>
      <a class="btn-primary" href="hotels.html">Mehmonxonalar sahifasiga qaytish</a>
    </div>
  `;
}

function findHotelById(hotelId) {
  return window.hotelsData.find((item) => Number(item.id) === hotelId);
}

function renderHotelDetail(container) {
  const hotelId = getHotelIdFromURL();

  if (!hotelId) {
    renderNotFound(container);
    return;
  }

  const hotel = findHotelById(hotelId);
  if (!hotel) {
    renderNotFound(container);
    return;
  }

  document.title = `${hotel.name} | MehmonxonaUZ`;

  const rooms = Array.isArray(hotel.rooms) ? hotel.rooms : [];
  const facilities = Array.isArray(hotel.facilities) ? hotel.facilities : [];

  container.innerHTML = `
    <article class="detail-header">
      <img class="detail-image" src="${hotel.image}" alt="${hotel.name}" />
      <div class="detail-content">
        <span class="badge">${hotel.region}</span>
        <h1>${hotel.name}</h1>
        <div class="detail-meta">
          <span>Yulduz: ${stars(hotel.stars)}</span>
          <span>Narx: <strong>$${hotel.price} / tun</strong></span>
          <span>Bog'lanish: ${hotel.contact || "—"}</span>
        </div>
        <p>${hotel.description}</p>
        <p><strong>Manzil:</strong> ${hotel.address}</p>
        <div class="facility-list">
          ${facilities.map((item) => `<span class="badge">${item}</span>`).join("")}
        </div>
        <div class="detail-flex">
          <a class="btn-primary" target="_blank" rel="noopener noreferrer" href="${hotel.location}">Joylashuvni ko'rish</a>
        </div>
      </div>
    </article>

    <section>
      <h2 class="room-title">Xonalar</h2>
      <div class="cards-grid">
        ${rooms
          .map(
            (room) => `
          <article class="room-card">
            <img src="${room.image}" alt="${room.type}" />
            <div class="room-content">
              <h3>${room.type}</h3>
              <p><strong>Narx:</strong> $${room.price} / tun</p>
              <p><strong>Sig'im:</strong> ${room.capacity} kishi</p>
              <p>${room.description}</p>
              <div class="facility-list">
                ${(room.features || []).map((feature) => `<span class="badge">${feature}</span>`).join("")}
              </div>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    </section>
  `;
}

initCommonUI();
initAuthNav();

const detailContainer = document.getElementById("hotelDetailContainer");
detailContainer.innerHTML = '<div class="loading-banner">Yuklanmoqda...</div>';

window.Api.fetchHotels()
  .then(function (list) {
    window.hotelsData = list || [];
    if (!window.hotelsData.length) {
      detailContainer.innerHTML =
        '<div class="error-box"><h2>Ma’lumotlar yo‘q</h2><p>MockAPI dan mehmonxonalar kelmadi.</p><a class="btn-primary" href="hotels.html">Ro‘yxatga qaytish</a></div>';
      return;
    }
    renderHotelDetail(detailContainer);
  })
  .catch(function () {
    detailContainer.innerHTML =
      '<div class="error-box"><h2>Yuklashda xatolik</h2><p>Internet yoki MockAPI manzilini tekshiring.</p><a class="btn-primary" href="hotels.html">Ro‘yxatga qaytish</a></div>';
  });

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
    scrollTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
}

const hotelsGrid = document.getElementById("hotelsGrid");
const searchInput = document.getElementById("searchInput");
const regionFilter = document.getElementById("regionFilter");
const priceFilter = document.getElementById("priceFilter");
const roomTypeFilter = document.getElementById("roomTypeFilter");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const resultCount = document.getElementById("resultCount");
const hotelsLoading = document.getElementById("hotelsLoading");

function stars(starCount) {
  return "★".repeat(starCount) + "☆".repeat(5 - starCount);
}

function fillFilterOptions() {
  while (regionFilter.options.length > 1) regionFilter.remove(1);
  while (roomTypeFilter.options.length > 1) roomTypeFilter.remove(1);

  const regions = [...new Set(window.hotelsData.map((hotel) => hotel.region))].sort();
  const roomTypes = [
    ...new Set(window.hotelsData.flatMap((hotel) => hotel.rooms.map((room) => room.type))),
  ].sort();

  regions.forEach((region) => {
    const option = document.createElement("option");
    option.value = region;
    option.textContent = region;
    regionFilter.appendChild(option);
  });

  roomTypes.forEach((roomType) => {
    const option = document.createElement("option");
    option.value = roomType;
    option.textContent = roomType;
    roomTypeFilter.appendChild(option);
  });
}

function isPriceInRange(price, range) {
  if (!range) return true;
  const [min, max] = range.split("-").map(Number);
  return price >= min && price <= max;
}

function filterHotels() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedRegion = regionFilter.value;
  const selectedPrice = priceFilter.value;
  const selectedRoomType = roomTypeFilter.value;

  const filtered = window.hotelsData.filter((hotel) => {
    const byName = hotel.name.toLowerCase().includes(query);
    const byRegion = !selectedRegion || hotel.region === selectedRegion;
    const byPrice = isPriceInRange(hotel.price, selectedPrice);
    const byRoomType = !selectedRoomType || hotel.rooms.some((room) => room.type === selectedRoomType);
    return byName && byRegion && byPrice && byRoomType;
  });

  renderHotels(filtered);
}

function renderHotels(hotels) {
  resultCount.textContent = `${hotels.length} ta mehmonxona topildi`;

  if (!hotels.length) {
    hotelsGrid.innerHTML = `<div class="empty-state"><h3>Mehmonxona topilmadi</h3><p>Filterlarni o'zgartirib qayta urinib ko'ring.</p></div>`;
    return;
  }

  hotelsGrid.innerHTML = hotels
    .map(
      (hotel) => `
    <article class="hotel-card">
      <img src="${hotel.image}" alt="${hotel.name}" />
      <div class="hotel-card-content">
        <div class="hotel-meta">
          <span>${hotel.region}</span>
          <span>${stars(hotel.stars)}</span>
        </div>
        <h3>${hotel.name}</h3>
        <p>${hotel.description}</p>
        <div class="hotel-meta">
          <strong>$${hotel.price} / tun</strong>
          <a class="btn-primary" href="hotel-detail.html?id=${hotel.id}">Batafsil</a>
        </div>
      </div>
    </article>
  `
    )
    .join("");
}

function attachEvents() {
  [searchInput, regionFilter, priceFilter, roomTypeFilter].forEach((el) => {
    el.addEventListener("input", filterHotels);
    el.addEventListener("change", filterHotels);
  });

  resetFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    regionFilter.value = "";
    priceFilter.value = "";
    roomTypeFilter.value = "";
    filterHotels();
  });
}

function showHotelsFetchError() {
  if (hotelsLoading) hotelsLoading.classList.add("hidden");
  resultCount.textContent = "";
  hotelsGrid.innerHTML =
    '<div class="empty-state"><h3>Ma’lumotlar yuklanmadi</h3><p>MockAPI <code>Products</code> endpointini va <code>js/config.js</code> dagi manzilni tekshiring. Internet aloqasi kerak.</p></div>';
}

initCommonUI();
initAuthNav();

window.Api.fetchHotels()
  .then(function (list) {
    window.hotelsData = list || [];
    if (hotelsLoading) hotelsLoading.classList.add("hidden");
    if (!window.hotelsData.length) {
      showHotelsFetchError();
      return;
    }
    fillFilterOptions();
    renderHotels(window.hotelsData);
    attachEvents();
  })
  .catch(function () {
    showHotelsFetchError();
  });

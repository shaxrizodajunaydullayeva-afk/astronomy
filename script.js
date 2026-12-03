const NEWS_STORAGE_KEY = "koinot-news-v1";
const FAVORITES_STORAGE_KEY = "koinot-favorites-v1";
const THEME_STORAGE_KEY = "koinot-theme-v1";
const ACCENT_STORAGE_KEY = "koinot-accent-v1";
const NASA_APOD_URL = "https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY";
const NASA_MEDIA_API = "https://images-api.nasa.gov";
const localGalleryItems = [
  { title: "Yulduzlararo tumanlik", description: "Mahalliy yaratilgan koinot illustratsiyasi.", image: "assets/images/orion-nebula.svg" },
  { title: "Mars va tadqiqot roveri", description: "Mahalliy yaratilgan Mars illustratsiyasi.", image: "assets/images/mars-orbit.svg" },
  { title: "Saturn halqalari", description: "Mahalliy yaratilgan Saturn illustratsiyasi.", image: "assets/images/saturn-rings.svg" }
];

const initialArticles = [
  {
    id: "mars-rover",
    title: "Marsni o‘rganuvchi robotlar qanday ishlaydi?",
    category: "sayyoralar",
    date: "2026-01-15",
    image: "",
    summary: "Mars roverlari Qizil sayyora yuzasini masofadan turib o‘rganadi.",
    body: "Mars roverlari kameralar, ilmiy asboblar va mustaqil harakatlanish tizimlari yordamida sayyora yuzasini tekshiradi. Ular to‘plagan ma’lumotlar olimlarga Marsning geologiyasi va qadimgi muhiti haqida tushuncha beradi."
  },
  {
    id: "space-telescope",
    title: "Kosmik teleskoplar olamni qanday kuzatadi?",
    category: "kosmik-tadqiqotlar",
    date: "2026-01-12",
    image: "",
    summary: "Yer atmosferasidan tashqaridagi teleskoplar uzoq osmon jismlarini kuzatishga yordam beradi.",
    body: "Kosmik teleskoplar atmosferaning xiralashtiruvchi ta’siridan tashqarida ishlaydi. Turli to‘lqin uzunliklaridagi kuzatuvlar yulduzlar, galaktikalar va boshqa osmon jismlarini chuqurroq o‘rganish imkonini beradi."
  },
  {
    id: "yulduzlar-hayoti",
    title: "Yulduzlar qanday tug‘iladi va rivojlanadi?",
    category: "yulduzlar",
    date: "2026-01-08",
    image: "",
    summary: "Gaz va chang bulutlaridan boshlangan yulduzlar uzoq umr davomida o‘zgarib boradi.",
    body: "Yulduzlar asosan gaz va changdan iborat ulkan bulutlar tortishish kuchi ta’sirida siqilganda shakllanadi. Ularning keyingi hayot yo‘li massasi va ichki jarayonlariga bog‘liq."
  }
];

const planets = [
  { name: "Merkuriy", color: "#a9a39b", hint: "Quyoshga eng yaqin sayyora", details: "Merkuriy kichik va toshli sayyora. Uning Quyoshga qaragan tomoni juda qiziydi, qorong‘i tomoni esa keskin soviydi." },
  { name: "Venera", color: "#d8aa70", hint: "Qalin bulutlar bilan qoplangan", details: "Venera qalin atmosferasi va kuchli issiqxona ta’siri bilan ajralib turadi. U Quyosh tizimidagi eng issiq sayyora." },
  { name: "Yer", color: "#4b8dd8", hint: "Bizning uyimiz", details: "Yer yuzasida suyuq suv keng tarqalgan va hozircha hayot mavjudligi ma’lum bo‘lgan yagona sayyoradir." },
  { name: "Mars", color: "#c75d42", hint: "Qizil sayyora", details: "Marsning qizg‘ish rangi tuprog‘idagi temir oksidlaridan kelib chiqadi. Robotlar uning yuzasini faol o‘rganmoqda." },
  { name: "Yupiter", color: "#d5a77e", hint: "Quyosh tizimidagi eng katta sayyora", details: "Yupiter gaz gigantidir. Uning atmosferasida ulkan bo‘ronlar, jumladan Katta Qizil Dog‘ kuzatiladi." },
  { name: "Saturn", color: "#d7c18d", hint: "Halqalari bilan mashhur", details: "Saturnning ko‘zga ko‘rinadigan halqalari muz va tosh bo‘laklaridan tashkil topgan." },
  { name: "Uran", color: "#83c6d1", hint: "Muz giganti", details: "Uran atmosferasidagi metan unga ko‘kimtir tus beradi. Sayyora o‘z o‘qi atrofida noodatiy qiyalikda aylanadi." },
  { name: "Neptun", color: "#4269c5", hint: "Quyoshdan eng uzoq sayyora", details: "Neptun uzoq va sovuq muz giganti bo‘lib, atmosferasida juda kuchli shamollar kuzatiladi." }
];

const categoryNames = {
  sayyoralar: "Sayyoralar",
  "kosmik-tadqiqotlar": "Kosmik tadqiqotlar",
  yulduzlar: "Yulduzlar"
};

const newsList = document.querySelector("#news-list");
const newsTemplate = document.querySelector("#news-card-template");
const newsEmptyState = document.querySelector("#news-empty-state");
const newsSearch = document.querySelector("#news-search");
const newsCategory = document.querySelector("#news-category");
const favoriteFilter = document.querySelector("#favorite-filter");
const articleDialog = document.querySelector("#article-dialog");
const statusMessage = document.querySelector("#app-message");
let articles = initialArticles;
let favorites = [];
let showingFavorites = false;

function showStatus(message) {
  statusMessage.textContent = message;
  statusMessage.hidden = false;
}

function readStorage(key) {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? null : JSON.parse(stored);
  } catch (error) {
    throw new Error(`Brauzer xotirasidagi ma’lumotni o‘qib bo‘lmadi: ${error.message}`);
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    showStatus(`Ma’lumotni saqlab bo‘lmadi. Brauzer xotirasini tekshiring: ${error.message}`);
    return false;
  }
}

function loadArticles() {
  const storedArticles = readStorage(NEWS_STORAGE_KEY);
  if (storedArticles === null) {
    writeStorage(NEWS_STORAGE_KEY, initialArticles);
    return initialArticles;
  }
  if (!Array.isArray(storedArticles)) {
    throw new Error("Yangiliklar ro‘yxati noto‘g‘ri formatda saqlangan.");
  }
  return storedArticles.filter((article) =>
    article &&
    typeof article.id === "string" &&
    typeof article.title === "string" &&
    typeof article.summary === "string"
  );
}

function loadFavorites() {
  const storedFavorites = readStorage(FAVORITES_STORAGE_KEY);
  if (storedFavorites === null) return [];
  if (!Array.isArray(storedFavorites)) {
    throw new Error("Sevimlilar ro‘yxati noto‘g‘ri formatda saqlangan.");
  }
  return storedFavorites.filter((id) => typeof id === "string");
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("uz-UZ", { year: "numeric", month: "long", day: "numeric" }).format(date);
}

function safeImageUrl(value) {
  try {
    const url = new URL(value, window.location.href);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function renderNews() {
  const query = newsSearch.value.trim().toLocaleLowerCase("uz");
  const category = newsCategory.value;
  const visibleArticles = articles.filter((article) => {
    const searchableText = `${article.title} ${article.summary} ${article.body || ""}`.toLocaleLowerCase("uz");
    return (!query || searchableText.includes(query)) &&
      (category === "all" || article.category === category) &&
      (!showingFavorites || favorites.includes(article.id));
  });

  newsList.replaceChildren();
  for (const article of visibleArticles) {
    const card = newsTemplate.content.firstElementChild.cloneNode(true);
    const image = card.querySelector("[data-news-image]");
    const imageUrl = safeImageUrl(article.image || "");
    if (imageUrl) {
      image.src = imageUrl;
      image.alt = article.imageAlt || article.title;
    } else {
      image.hidden = true;
    }

    card.dataset.newsId = article.id;
    card.querySelector("[data-news-category]").textContent = categoryNames[article.category] || "Yangilik";
    card.querySelector("[data-news-title]").textContent = article.title;
    card.querySelector("[data-news-summary]").textContent = article.summary;
    const date = card.querySelector("[data-news-date]");
    date.textContent = formatDate(article.date);
    if (article.date) date.dateTime = article.date;

    const favoriteButton = card.querySelector("[data-toggle-favorite]");
    const isFavorite = favorites.includes(article.id);
    favoriteButton.setAttribute("aria-pressed", String(isFavorite));
    favoriteButton.setAttribute("aria-label", isFavorite ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo‘shish");
    card.querySelector("[data-favorite-label]").textContent = isFavorite ? "Saqlangan" : "Saqlash";
    card.querySelector("[data-read-article]").dataset.articleId = article.id;
    favoriteButton.dataset.articleId = article.id;
    newsList.append(card);
  }
  newsEmptyState.hidden = visibleArticles.length > 0;
  newsEmptyState.textContent = showingFavorites && favorites.length === 0
    ? "Hali sevimli maqolalaringiz yo‘q."
    : "So‘rovingiz bo‘yicha yangilik topilmadi.";
}

function renderPlanets() {
  const list = document.querySelector("#planet-list");
  list.replaceChildren();
  for (const planet of planets) {
    const item = document.createElement("li");
    item.className = "planet-card";
    const button = document.createElement("button");
    button.className = "planet-card__toggle";
    button.type = "button";
    button.setAttribute("aria-expanded", "false");
    button.style.setProperty("--planet-color", planet.color);

    const orb = document.createElement("span");
    orb.className = "planet-card__orb";
    orb.setAttribute("aria-hidden", "true");
    const title = document.createElement("span");
    const name = document.createElement("span");
    name.className = "planet-card__name";
    name.textContent = planet.name;
    const hint = document.createElement("span");
    hint.className = "planet-card__hint";
    hint.textContent = planet.hint;
    title.append(name, hint);
    button.append(orb, title);

    const details = document.createElement("p");
    details.className = "planet-card__details";
    details.textContent = planet.details;
    details.hidden = true;
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      details.hidden = expanded;
    });
    item.append(button, details);
    list.append(item);
  }
  document.querySelector("#planet-empty-state").hidden = planets.length > 0;
}

function getNasaItems(payload) {
  const items = payload && payload.collection && Array.isArray(payload.collection.items)
    ? payload.collection.items
    : [];
  return items.filter((item) => item && Array.isArray(item.data) && item.data[0] && item.data[0].nasa_id);
}

async function fetchNasaSearch(query, mediaType, pageSize = 5) {
  const url = new URL(`${NASA_MEDIA_API}/search`);
  url.searchParams.set("q", query);
  url.searchParams.set("media_type", mediaType);
  url.searchParams.set("page_size", String(pageSize));
  const response = await fetch(url);
  if (!response.ok) throw new Error(`NASA Media Library ${response.status} javobini qaytardi.`);
  return getNasaItems(await response.json());
}

function getNasaThumbnail(item) {
  const imageLink = item.links?.find((link) => /\.(jpg|jpeg|png|webp)(\?|$)/i.test(link.href));
  return imageLink ? safeImageUrl(imageLink.href) : "";
}

function createGalleryCard(item) {
  const card = document.createElement("li");
  card.className = "news-card media-card";

  if (item.video) {
    const video = document.createElement("video");
    video.className = "media-card__video";
    video.controls = true;
    video.preload = "none";
    video.playsInline = true;
    if (item.image) video.poster = item.image;
    const source = document.createElement("source");
    source.src = item.video;
    source.type = "video/mp4";
    video.append(source);
    video.addEventListener("error", () => {
      const link = document.createElement("a");
      link.className = "media-card__video";
      link.href = item.source || item.video;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Video bevosita ijro etilmadi — NASA manbasida ochish";
      video.replaceWith(link);
    }, { once: true });
    card.append(video);
  } else {
    const image = document.createElement("img");
    image.className = "news-card__image";
    image.src = item.image;
    image.alt = item.title;
    image.loading = "lazy";
    image.addEventListener("error", () => {
      image.src = "assets/images/orion-nebula.svg";
      image.alt = `${item.title} — mahalliy illustratsiya`;
    }, { once: true });
    card.append(image);
  }

  const body = document.createElement("div");
  body.className = "news-card__content";
  const title = document.createElement("h3");
  title.className = "news-card__title";
  title.textContent = item.title;
  const description = document.createElement("p");
  description.className = "news-card__summary";
  description.textContent = item.description;
  body.append(title, description);
  if (item.source) {
    const link = document.createElement("a");
    link.href = item.source;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "NASA manbasini ochish";
    body.append(link);
  }
  card.append(body);
  return card;
}

function renderLocalGallery(message = "") {
  const list = document.querySelector("#media-gallery");
  list.replaceChildren(...localGalleryItems.map(createGalleryCard));
  document.querySelector("#media-empty-state").hidden = true;
  const status = document.querySelector("#media-status");
  status.textContent = message;
  status.hidden = !message;
}

async function loadNasaGallery() {
  const status = document.querySelector("#media-status");
  try {
    const [imageItems, videoItems] = await Promise.all([
      fetchNasaSearch("nebula", "image", 5),
      fetchNasaSearch("NASA space exploration", "video", 3)
    ]);

    const galleryItems = imageItems
      .map((item) => {
        const data = item.data[0];
        const image = getNasaThumbnail(item);
        if (!image) return null;
        return {
          title: data.title || "NASA koinot tasviri",
          description: "NASA Image and Video Library",
          image,
          source: `https://images.nasa.gov/details/${encodeURIComponent(data.nasa_id)}`
        };
      })
      .filter(Boolean)
      .slice(0, 4);

    const videoItem = videoItems[0];
    if (videoItem) {
      const data = videoItem.data[0];
      const manifestUrl = `${NASA_MEDIA_API}/asset/${encodeURIComponent(data.nasa_id)}`;
      const manifestResponse = await fetch(manifestUrl);
      if (!manifestResponse.ok) throw new Error(`NASA video manbasi ${manifestResponse.status} javobini qaytardi.`);
      const manifest = await manifestResponse.json();
      const videoAsset = manifest.collection?.items?.find((asset) => /\.mp4(\?|$)/i.test(asset.href));
      const thumbnail = getNasaThumbnail(videoItem);
      const fallbackImage = safeImageUrl(videoItem.links?.[0]?.href || "");
      const videoUrl = videoAsset ? safeImageUrl(videoAsset.href.replace(/^http:/i, "https:")) : "";
      if (videoUrl) {
        galleryItems.push({
          title: data.title || "NASA videosi",
          description: "NASA Media Library videosi. Ko‘rish uchun ijro tugmasini bosing.",
          image: thumbnail || fallbackImage,
          video: videoUrl,
          source: `https://images.nasa.gov/details/${encodeURIComponent(data.nasa_id)}`
        });
      }
    }

    if (!galleryItems.length) throw new Error("NASA Media Library hozircha ko‘rsatiladigan media qaytarmadi.");
    document.querySelector("#media-gallery").replaceChildren(...galleryItems.map(createGalleryCard));
    document.querySelector("#media-empty-state").hidden = true;
    status.hidden = true;
  } catch (error) {
    renderLocalGallery(`NASA galereyasini yuklab bo‘lmadi: ${error.message} Hozir mahalliy koinot illustratsiyalari ko‘rsatilmoqda.`);
  }
}

function openArticle(articleId) {
  const article = articles.find((item) => item.id === articleId);
  if (!article) return;
  document.querySelector("#article-title").textContent = article.title;
  const content = document.querySelector("#article-content");
  content.replaceChildren();
  const category = document.createElement("p");
  category.className = "news-card__category";
  category.textContent = categoryNames[article.category] || "Yangilik";
  const date = document.createElement("p");
  date.className = "news-card__date";
  date.textContent = formatDate(article.date);
  const body = document.createElement("p");
  body.textContent = article.body || article.summary;
  content.append(category, date, body);
  if (typeof articleDialog.showModal === "function") articleDialog.showModal();
  else articleDialog.setAttribute("open", "");
}

async function loadNasaPicture() {
  const loading = document.querySelector("#nasa-loading");
  const content = document.querySelector("#nasa-content");
  const message = document.querySelector("#nasa-message");
  try {
    const response = await fetch(NASA_APOD_URL);
    if (!response.ok) throw new Error(`NASA serveri ${response.status} javobini qaytardi.`);
    const picture = await response.json();
    renderNasaPicture(picture);
    loading.hidden = true;
    content.hidden = false;
  } catch (error) {
    loading.hidden = true;
    const apodReason = error.message.includes("429")
      ? "NASA DEMO_KEY so‘rov limiti tugagan (429)."
      : `NASA APOD xizmati javob bermadi (${error.message})`;
    try {
      const fallbackItems = await fetchNasaSearch("astronomy nebula", "image", 1);
      const fallback = fallbackItems[0];
      const image = fallback && getNasaThumbnail(fallback);
      if (!fallback || !image) throw new Error("NASA Media Library muqobil tasvir qaytarmadi.");
      const data = fallback.data[0];
      renderNasaPicture({
        title: data.title || "NASA koinot tasviri",
        date: data.date_created || "",
        explanation: "Bu tasvir NASA Image Library katalogidan olindi. APOD xizmati vaqtincha mavjud emasligi sabab bugungi surat o‘rniga NASA katalogidagi tasvir ko‘rsatildi.",
        url: image,
        media_type: "image",
        nasa_id: data.nasa_id
      });
      content.hidden = false;
      message.textContent = `${apodReason} Uning o‘rniga NASA Image Library tasviri ko‘rsatilmoqda.`;
      message.hidden = false;
    } catch (fallbackError) {
      message.textContent = `${apodReason} Muqobil NASA tasviri ham olinmadi: ${fallbackError.message}`;
      message.hidden = false;
    }
  }
}

function renderNasaPicture(picture) {
  if (!picture.title || !picture.url || !picture.explanation) {
    throw new Error("NASA API kutilgan ma’lumotlarni qaytarmadi.");
  }
  const mediaUrl = safeImageUrl(picture.url);
  if (!mediaUrl) throw new Error("NASA API qaytargan media manzili yaroqsiz.");
  document.querySelector("#nasa-date").textContent = formatDate(String(picture.date || "").slice(0, 10));
  document.querySelector("#nasa-image-title").textContent = picture.title;
  document.querySelector("#nasa-explanation").textContent = picture.explanation;
  const source = document.querySelector("#nasa-source");
  source.href = picture.nasa_id
    ? `https://images.nasa.gov/details/${encodeURIComponent(picture.nasa_id)}`
    : safeImageUrl(picture.hdurl) || mediaUrl;

  const media = document.querySelector("#nasa-media");
  media.replaceChildren();
  if (picture.media_type === "image") {
    const image = document.createElement("img");
    image.src = mediaUrl;
    image.alt = picture.title;
    image.loading = "lazy";
    media.append(image);
    return;
  }
  if (picture.media_type === "video") {
    const videoLink = document.createElement("a");
    videoLink.href = mediaUrl;
    videoLink.target = "_blank";
    videoLink.rel = "noopener noreferrer";
    videoLink.textContent = "Videoni NASA manbasida tomosha qilish";
    media.append(videoLink);
    return;
  }
  throw new Error("NASA qaytargan media turi qo‘llab-quvvatlanmaydi.");
}

function setupNavigation() {
  const toggle = document.querySelector("#navbar-toggle");
  const navigation = document.querySelector("#primary-navigation");
  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Navigatsiya menyusini ochish" : "Navigatsiya menyusini yopish");
    navigation.classList.toggle("is-open", !isOpen);
  });
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      navigation.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Navigatsiya menyusini ochish");
    }
  });
}

function applyAppearance(theme, accent) {
  const validTheme = theme === "light" ? "light" : "dark";
  const validAccent = ["blue", "violet", "teal"].includes(accent) ? accent : "blue";
  document.body.dataset.theme = validTheme;
  document.body.dataset.accent = validAccent;

  const themeToggle = document.querySelector("#theme-toggle");
  const themeLabel = document.querySelector("#theme-label");
  const nextThemeLabel = validTheme === "dark" ? "Yorug‘ rejim" : "Tungi rejim";
  themeToggle.setAttribute("aria-label", `${nextThemeLabel}ga o‘tish`);
  themeLabel.textContent = validTheme === "dark" ? "Tungi rejim" : "Yorug‘ rejim";

  document.querySelectorAll("[data-accent-choice]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.accentChoice === validAccent));
  });
}

function setupAppearance() {
  let theme = "dark";
  let accent = "blue";
  try {
    theme = readStorage(THEME_STORAGE_KEY) || theme;
    accent = readStorage(ACCENT_STORAGE_KEY) || accent;
  } catch (error) {
    showStatus(`${error.message} Standart ko‘rinish ishlatiladi.`);
  }
  applyAppearance(theme, accent);

  document.querySelector("#theme-toggle").addEventListener("click", () => {
    const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
    applyAppearance(nextTheme, document.body.dataset.accent);
    writeStorage(THEME_STORAGE_KEY, nextTheme);
  });

  document.querySelectorAll("[data-accent-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextAccent = button.dataset.accentChoice;
      applyAppearance(document.body.dataset.theme, nextAccent);
      writeStorage(ACCENT_STORAGE_KEY, nextAccent);
    });
  });
}

function setupInteractions() {
  document.querySelector("#news-filters").addEventListener("submit", (event) => event.preventDefault());
  newsSearch.addEventListener("input", renderNews);
  newsCategory.addEventListener("change", renderNews);
  favoriteFilter.addEventListener("click", () => {
    showingFavorites = !showingFavorites;
    favoriteFilter.setAttribute("aria-pressed", String(showingFavorites));
    renderNews();
  });

  newsList.addEventListener("click", (event) => {
    const readButton = event.target.closest("[data-read-article]");
    const favoriteButton = event.target.closest("[data-toggle-favorite]");
    if (readButton) openArticle(readButton.dataset.articleId);
    if (favoriteButton) {
      const articleId = favoriteButton.dataset.articleId;
      const nextFavorites = favorites.includes(articleId)
        ? favorites.filter((id) => id !== articleId)
        : [...favorites, articleId];
      if (writeStorage(FAVORITES_STORAGE_KEY, nextFavorites)) {
        favorites = nextFavorites;
        renderNews();
      }
    }
  });

  document.querySelector("#article-close").addEventListener("click", () => {
    if (typeof articleDialog.close === "function") articleDialog.close();
    else articleDialog.removeAttribute("open");
  });
  articleDialog.addEventListener("click", (event) => {
    if (event.target === articleDialog) {
      if (typeof articleDialog.close === "function") articleDialog.close();
      else articleDialog.removeAttribute("open");
    }
  });

  const backToTop = document.querySelector("#back-to-top");
  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 500);
  }, { passive: true });
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

function setupScrollEffects() {
  const sections = document.querySelectorAll("main section");
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  for (const section of sections) {
    section.classList.add("scroll-reveal");
    observer.observe(section);
  }
}

function initialize() {
  setupAppearance();
  try {
    articles = loadArticles();
    favorites = loadFavorites();
  } catch (error) {
    showStatus(`${error.message} Vaqtinchalik namunaviy yangiliklar ko‘rsatilmoqda.`);
  }

  document.querySelector("#current-year").textContent = String(new Date().getFullYear());
  document.querySelector("#news-loading").hidden = true;
  renderNews();
  renderPlanets();
  renderLocalGallery();
  setupNavigation();
  setupInteractions();
  setupScrollEffects();
  loadNasaPicture();
  loadNasaGallery();
}

window.addEventListener("storage", (event) => {
  if (event.key === THEME_STORAGE_KEY || event.key === ACCENT_STORAGE_KEY) {
    try {
      const theme = event.key === THEME_STORAGE_KEY ? JSON.parse(event.newValue) : document.body.dataset.theme;
      const accent = event.key === ACCENT_STORAGE_KEY ? JSON.parse(event.newValue) : document.body.dataset.accent;
      applyAppearance(theme, accent);
    } catch (error) {
      showStatus(`Ko‘rinish sozlamasini yangilab bo‘lmadi: ${error.message}`);
    }
  }

  if (event.key === NEWS_STORAGE_KEY || event.key === FAVORITES_STORAGE_KEY) {
    try {
      articles = loadArticles();
      favorites = loadFavorites();
      renderNews();
    } catch (error) {
      showStatus(error.message);
    }
  }
});

initialize();
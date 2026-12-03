const NEWS_STORAGE_KEY = "koinot-news-v1";

const categoryLabels = {
  sayyoralar: "Sayyoralar",
  "kosmik-tadqiqotlar": "Kosmik tadqiqotlar",
  yulduzlar: "Yulduzlar"
};

const form = document.querySelector("#admin-form");
const articleList = document.querySelector("#admin-article-list");
const emptyMessage = document.querySelector("#admin-empty");
const notice = document.querySelector("#admin-notice");
const errorMessage = document.querySelector("#admin-error");
const cancelButton = document.querySelector("#admin-cancel");
let articles = [];
let editingId = null;

function showNotice(message, isError = false) {
  notice.textContent = message;
  notice.hidden = false;
  notice.classList.toggle("admin-notice--error", isError);
}

function readArticles() {
  try {
    const stored = localStorage.getItem(NEWS_STORAGE_KEY);
    if (stored === null) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error("Saqlangan yangiliklar ro‘yxati noto‘g‘ri formatda.");
    return parsed.filter((article) =>
      article &&
      typeof article.id === "string" &&
      typeof article.title === "string" &&
      typeof article.summary === "string"
    );
  } catch (error) {
    throw new Error(`Yangiliklarni o‘qib bo‘lmadi: ${error.message}`);
  }
}

function saveArticles(nextArticles) {
  try {
    localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(nextArticles));
    articles = nextArticles;
    render();
    return true;
  } catch (error) {
    showNotice(`Brauzer xotirasiga saqlab bo‘lmadi: ${error.message}`, true);
    return false;
  }
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function render() {
  const counts = {
    sayyoralar: articles.filter((article) => article.category === "sayyoralar").length,
    research: articles.filter((article) => article.category === "kosmik-tadqiqotlar").length,
    stars: articles.filter((article) => article.category === "yulduzlar").length
  };
  document.querySelector("#admin-total").textContent = String(articles.length);
  document.querySelector("#admin-planets").textContent = String(counts.sayyoralar);
  document.querySelector("#admin-research").textContent = String(counts.research);
  document.querySelector("#admin-stars").textContent = String(counts.stars);
  articleList.replaceChildren();

  for (const article of articles) {
    const item = makeElement("li", "admin-article");
    const details = document.createElement("div");
    details.append(
      makeElement("h3", "", article.title),
      makeElement("p", "", `${categoryLabels[article.category] || "Yangilik"} · ${article.date || "Sana ko‘rsatilmagan"}`)
    );
    const actions = makeElement("div", "admin-article__actions");
    const editButton = makeElement("button", "", "Tahrirlash");
    editButton.type = "button";
    editButton.dataset.editArticle = article.id;
    const deleteButton = makeElement("button", "", "O‘chirish");
    deleteButton.type = "button";
    deleteButton.dataset.deleteArticle = article.id;
    actions.append(editButton, deleteButton);
    item.append(details, actions);
    articleList.append(item);
  }
  emptyMessage.hidden = articles.length > 0;
}

function resetForm() {
  form.reset();
  const now = new Date();
  const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  document.querySelector("#article-date-input").value = localToday;
  editingId = null;
  document.querySelector("#form-heading").textContent = "Yangi yangilik qo‘shish";
  document.querySelector("#admin-submit").textContent = "Yangilikni saqlash";
  cancelButton.hidden = true;
  errorMessage.hidden = true;
}

function startEditing(articleId) {
  const article = articles.find((item) => item.id === articleId);
  if (!article) {
    showNotice("Tahrirlanadigan maqola topilmadi. Ro‘yxat yangilandi.", true);
    articles = readArticles();
    render();
    return;
  }
  editingId = article.id;
  document.querySelector("#article-title-input").value = article.title;
  document.querySelector("#article-category-input").value = article.category;
  document.querySelector("#article-date-input").value = article.date || "";
  document.querySelector("#article-image-input").value = article.image || "";
  document.querySelector("#article-summary-input").value = article.summary;
  document.querySelector("#article-body-input").value = article.body || article.summary;
  document.querySelector("#form-heading").textContent = "Yangilikni tahrirlash";
  document.querySelector("#admin-submit").textContent = "O‘zgarishlarni saqlash";
  cancelButton.hidden = false;
  errorMessage.hidden = true;
  document.querySelector("#article-title-input").focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const title = String(data.get("title") || "").trim();
  const category = String(data.get("category") || "");
  const date = String(data.get("date") || "");
  const image = String(data.get("image") || "").trim();
  const summary = String(data.get("summary") || "").trim();
  const body = String(data.get("body") || "").trim();

  if (!title || !date || !summary || !body || !categoryLabels[category]) {
    errorMessage.textContent = "Barcha majburiy maydonlarni to‘ldiring.";
    errorMessage.hidden = false;
    return;
  }
  if (image) {
    try {
      const imageUrl = new URL(image);
      if (!["http:", "https:"].includes(imageUrl.protocol)) throw new Error("protocol");
    } catch {
      errorMessage.textContent = "Rasm manzili http:// yoki https:// bilan boshlanishi kerak.";
      errorMessage.hidden = false;
      return;
    }
  }

  const article = {
    id: editingId || (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`),
    title,
    category,
    date,
    image,
    imageAlt: title,
    summary,
    body
  };
  const nextArticles = editingId
    ? articles.map((item) => item.id === editingId ? article : item)
    : [article, ...articles];
  const wasEditing = editingId !== null;
  if (saveArticles(nextArticles)) {
    resetForm();
    showNotice(wasEditing ? "Yangilik yangilandi." : "Yangilik saqlandi va asosiy saytda ko‘rinadi.");
  }
});

articleList.addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-edit-article]");
  const deleteButton = event.target.closest("[data-delete-article]");
  if (editButton) startEditing(editButton.dataset.editArticle);
  if (deleteButton) {
    const article = articles.find((item) => item.id === deleteButton.dataset.deleteArticle);
    if (!article) return;
    if (!window.confirm(`“${article.title}” yangiligini o‘chirasizmi?`)) return;
    if (saveArticles(articles.filter((item) => item.id !== article.id))) {
      showNotice("Yangilik o‘chirildi va asosiy saytdan olib tashlandi.");
    }
  }
});

cancelButton.addEventListener("click", resetForm);

window.addEventListener("storage", (event) => {
  if (event.key === NEWS_STORAGE_KEY) {
    try {
      articles = readArticles();
      render();
      showNotice("Yangiliklar boshqa oynada o‘zgartirildi; ro‘yxat yangilandi.");
    } catch (error) {
      showNotice(error.message, true);
    }
  }
});

try {
  articles = readArticles();
  render();
} catch (error) {
  showNotice(error.message, true);
}
resetForm();

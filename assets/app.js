import { renderHomeView } from "./views/homeView.js";
import { renderAboutView } from "./views/aboutView.js";
import { renderMembersView } from "./views/membersView.js";
import { renderArchiveView } from "./views/archiveView.js";

export const store = {
  lang: localStorage.getItem("cpg_lang") || "ko",
  theme: localStorage.getItem("cpg_theme") || "light",
  pages: [],
  about: {},
  members: [],
  organizations: [],
  memberMap: new Map(),
  categories: [],
  categoryMap: new Map(),
  posts: [],
  route: {
    page: "home",
    category: "all",
    author: "all",
    post: null
  }
};

export function t(value, lang = store.lang) {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    return value[lang] || value.ko || value.en || "";
  }
  return String(value);
}

export function getPostAuthorIds(post) {
  if (!post) return [];
  const raw = Array.isArray(post.authorIds)
    ? post.authorIds
    : post.authorId
      ? [post.authorId]
      : [];
  return [...new Set(raw.map((id) => String(id).trim()).filter(Boolean))];
}

export function formatAuthors(post, { withAffiliation = false } = {}) {
  const ids = getPostAuthorIds(post);
  if (ids.length === 0) return "";

  const resolved = ids.map((id) => {
    const entry = store.memberMap.get(id);
    if (!entry) return { name: id, affiliation: "" };
    return { name: t(entry.name), affiliation: t(entry.affiliation) };
  });

  if (withAffiliation) {
    return resolved
      .map((a) => (a.affiliation ? `${a.name} (${a.affiliation})` : a.name))
      .join(", ");
  }

  if (resolved.length === 1) {
    const single = resolved[0];
    return single.affiliation ? `${single.name} · ${single.affiliation}` : single.name;
  }

  const names = resolved.map((a) => a.name).join(", ");
  const coLabel = store.lang === "ko" ? "공동 집필" : "Co-authored";
  return `${names} · ${coLabel}`;
}

export function renderMath(element) {
  if (!element || typeof window.renderMathInElement !== "function") return;
  try {
    window.renderMathInElement(element, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false }
      ],
      throwOnError: false
    });
  } catch (err) {
    console.warn("[CPG] KaTeX 렌더링 경고:", err);
  }
}

async function fetchJson(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) {
    throw new Error(`${path} 로드 실패 (HTTP ${res.status})`);
  }
  return res.json();
}

async function init() {
  applyTheme(store.theme);
  applyLangStaticText();
  bindGlobalControls();

  try {
    const [pages, about, members, categories, posts] = await Promise.all([
      fetchJson("./data/pages.json"),
      fetchJson("./data/about.json"),
      fetchJson("./data/members.json"),
      fetchJson("./data/categories.json"),
      fetchJson("./data/posts.json")
    ]);

    store.pages = (Array.isArray(pages) ? pages : [])
      .filter((p) => p.visible !== false)
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

    store.about = about || {};

    const allMembers = Array.isArray(members) ? members : [];
    store.memberMap.clear();
    allMembers.forEach((m) => store.memberMap.set(m.id, m));

    store.members = allMembers.filter(
      (m) => m.type !== "organization" && m.active !== false
    );
    store.organizations = allMembers.filter(
      (m) => m.type === "organization" && m.active !== false
    );

    store.categories = (Array.isArray(categories) ? categories : [])
      .filter((c) => c.visible !== false)
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    store.categoryMap.clear();
    store.categories.forEach((c) => store.categoryMap.set(c.id, c));

    store.posts = (Array.isArray(posts) ? posts : [])
      .filter((post) => post.status === "published")
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    syncRouteFromURL();
    renderGlobalNav();
    renderCurrentView();
  } catch (err) {
    console.error("[CPG] 초기화 오류:", err);
    renderFatalError(err);
  }
}

function syncRouteFromURL() {
  const params = new URLSearchParams(window.location.search);
  const requestedPage = params.get("page") || "home";
  const isValidPage = store.pages.some((p) => p.id === requestedPage);

  store.route.page = isValidPage ? requestedPage : "home";

  if (store.route.page === "archive") {
    const requestedCat = params.get("category") || "all";
    store.route.category =
      requestedCat === "all" || store.categoryMap.has(requestedCat)
        ? requestedCat
        : "all";

    const requestedAuthor = params.get("author") || "all";
    store.route.author =
      requestedAuthor === "all" || store.memberMap.has(requestedAuthor)
        ? requestedAuthor
        : "all";

    store.route.post = params.get("post") || null;
  } else {
    store.route.category = "all";
    store.route.author = "all";
    store.route.post = null;
  }
}

export function navigate(page, category = "all", postId = null, author = "all") {
  const isArchive = page === "archive";
  const validCategory =
    isArchive && category && (category === "all" || store.categoryMap.has(category))
      ? category
      : "all";
  const validAuthor =
    isArchive && author && (author === "all" || store.memberMap.has(author))
      ? author
      : "all";

  store.route.page = page;
  store.route.category = validCategory;
  store.route.author = validAuthor;
  store.route.post = isArchive ? postId : null;

  const url = new URL(window.location.href);
  if (page === "home") {
    url.searchParams.delete("page");
  } else {
    url.searchParams.set("page", page);
  }

  if (isArchive && validCategory !== "all") {
    url.searchParams.set("category", validCategory);
  } else {
    url.searchParams.delete("category");
  }

  if (isArchive && validAuthor !== "all") {
    url.searchParams.set("author", validAuthor);
  } else {
    url.searchParams.delete("author");
  }

  if (isArchive && postId) {
    url.searchParams.set("post", postId);
  } else {
    url.searchParams.delete("post");
  }

  window.history.pushState({}, "", url);
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderGlobalNav();
  renderCurrentView();
}

function renderGlobalNav() {
  const nav = document.getElementById("global-nav");
  if (!nav) return;
  nav.innerHTML = "";

  store.pages.forEach((pageItem) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nav-btn";
    btn.textContent = t(pageItem.label);

    if (store.route.page === pageItem.id) {
      btn.classList.add("active");
      btn.setAttribute("aria-current", "page");
    }

    btn.addEventListener("click", () => navigate(pageItem.id));
    nav.appendChild(btn);
  });
}

function renderCurrentView() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  switch (store.route.page) {
    case "home":
      renderHomeView(app, store, navigate);
      break;
    case "about":
      renderAboutView(app, store, navigate);
      break;
    case "members":
      renderMembersView(app, store, navigate);
      break;
    case "archive":
      renderArchiveView(app, store, navigate);
      break;
    default:
      renderHomeView(app, store, navigate);
  }
}

function applyTheme(theme) {
  store.theme = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = store.theme;
  localStorage.setItem("cpg_theme", store.theme);

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.textContent = store.theme === "dark" ? "Light" : "Dark";
  }
}

function applyLangStaticText() {
  document.documentElement.lang = store.lang;
  localStorage.setItem("cpg_lang", store.lang);

  const brandTitle = document.getElementById("brand-title");
  if (brandTitle) {
    brandTitle.textContent = store.lang === "ko" ? "중부경" : "ChungPuGyeong";
  }

  const footerCopy = document.getElementById("footer-copy");
  if (footerCopy) {
    footerCopy.textContent =
      store.lang === "ko"
        ? "독립 연구자들의 공동 지식 아카이브 및 학술 에디토리얼 저널"
        : "A Collaborative Knowledge Archive & Academic Editorial Journal";
  }

  const langBtn = document.getElementById("lang-toggle");
  if (langBtn) {
    langBtn.textContent = store.lang === "ko" ? "EN" : "KO";
  }
}

function bindGlobalControls() {
  const brandLink = document.getElementById("brand-link");
  if (brandLink) {
    brandLink.addEventListener("click", (e) => {
      e.preventDefault();
      navigate("home");
    });
  }

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      applyTheme(store.theme === "dark" ? "light" : "dark");
    });
  }

  const langBtn = document.getElementById("lang-toggle");
  if (langBtn) {
    langBtn.addEventListener("click", () => {
      store.lang = store.lang === "ko" ? "en" : "ko";
      applyLangStaticText();
      renderGlobalNav();
      renderCurrentView();
    });
  }

  window.addEventListener("popstate", () => {
    syncRouteFromURL();
    renderGlobalNav();
    renderCurrentView();
  });
}

function renderFatalError(err) {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  const box = document.createElement("div");
  box.className = "error-box";

  const title = document.createElement("h2");
  title.textContent = "데이터를 불러오지 못했습니다.";

  const msg = document.createElement("p");
  msg.textContent = `${err.message} (로컬에서 열 경우 file:// 대신 VS Code Live Server 또는 npx serve . 로 실행해 주세요.)`;

  box.append(title, msg);
  app.appendChild(box);
}

init();

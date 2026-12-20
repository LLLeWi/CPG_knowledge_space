import { t, formatAuthors } from "../app.js";

function createPostCard(post, store, navigate) {
  const card = document.createElement("article");
  card.className = "card card-clickable";
  card.tabIndex = 0;

  const catObj = store.categoryMap.get(post.category);

  const meta = document.createElement("div");
  meta.className = "card-meta";

  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = catObj ? t(catObj.label) : post.category;

  const date = document.createElement("time");
  date.textContent = post.date || "";

  meta.append(badge, date);

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = t(post.title);

  const summary = document.createElement("p");
  summary.className = "card-summary";
  summary.textContent = t(post.summary);

  const footer = document.createElement("div");
  footer.className = "card-footer";
  footer.textContent = formatAuthors(post);

  const top = document.createElement("div");
  top.append(meta, title, summary);
  card.append(top, footer);

  const openPost = () => navigate("archive", post.category, post.id);
  card.addEventListener("click", openPost);
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openPost();
    }
  });

  return card;
}

export function renderHomeView(container, store, navigate) {
  const isKo = store.lang === "ko";

  const hero = document.createElement("section");
  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "CHUNGPUGYEONG · ACADEMIC ARCHIVE";

  const h1 = document.createElement("h1");
  h1.className = "page-title";
  h1.textContent = isKo
    ? "탐구의 궤적을 기록하는 공동 지식 아카이브"
    : "A Collaborative Knowledge Archive of Rigorous Inquiry";

  const lead = document.createElement("p");
  lead.className = "page-lead";
  lead.textContent = isKo
    ? "수학, 물리·과학, 기술·전자, 야구 분석과 비평적 에세이를 엄밀한 기준으로 아카이빙합니다."
    : "Archiving analytical articles across mathematics, physics, electronics, baseball analytics, and essays.";

  hero.append(eyebrow, h1, lead);
  container.appendChild(hero);

  const featuredPosts = store.posts.filter((p) => p.featured === true);
  if (featuredPosts.length > 0) {
    const secHeader = document.createElement("div");
    secHeader.className = "section-header";

    const secTitle = document.createElement("h2");
    secTitle.className = "section-title";
    secTitle.textContent = isKo ? "주요 기고글" : "Featured Articles";

    secHeader.appendChild(secTitle);
    container.appendChild(secHeader);

    const grid = document.createElement("div");
    grid.className = "card-grid";
    featuredPosts.forEach((post) => {
      grid.appendChild(createPostCard(post, store, navigate));
    });
    container.appendChild(grid);
  }

  const recentHeader = document.createElement("div");
  recentHeader.className = "section-header";

  const recentTitle = document.createElement("h2");
  recentTitle.className = "section-title";
  recentTitle.textContent = isKo ? "최신 기고글" : "Recent Articles";

  const viewAllBtn = document.createElement("button");
  viewAllBtn.type = "button";
  viewAllBtn.className = "text-link-btn";
  viewAllBtn.textContent = isKo ? "전체 아카이브 보기 →" : "View All Archive →";
  viewAllBtn.addEventListener("click", () => navigate("archive", "all"));

  recentHeader.append(recentTitle, viewAllBtn);
  container.appendChild(recentHeader);

  if (store.posts.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-box";
    empty.textContent = isKo
      ? "현재 게시된 기고글이 없습니다."
      : "No published articles yet.";
    container.appendChild(empty);
    return;
  }

  const recentGrid = document.createElement("div");
  recentGrid.className = "card-grid";
  store.posts.slice(0, 6).forEach((post) => {
    recentGrid.appendChild(createPostCard(post, store, navigate));
  });
  container.appendChild(recentGrid);
}

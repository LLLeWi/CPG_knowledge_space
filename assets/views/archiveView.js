import { t, renderMath, formatAuthors, getPostAuthorIds } from "../app.js";

function renderArticleDetail(container, post, store, navigate) {
  const isKo = store.lang === "ko";
  const wrapper = document.createElement("article");
  wrapper.className = "article-reader";

  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className = "back-btn";
  backBtn.textContent = isKo ? "← 목록으로 돌아가기" : "← Back to Archive";
  backBtn.addEventListener("click", () =>
    navigate("archive", store.route.category, null, store.route.author)
  );
  wrapper.appendChild(backBtn);

  if (!post) {
    const empty = document.createElement("div");
    empty.className = "empty-box";
    empty.textContent = isKo
      ? "비공개로 전환되었거나 존재하지 않는 기고글입니다."
      : "This article is unpublished or does not exist.";
    wrapper.appendChild(empty);
    container.appendChild(wrapper);
    return;
  }

  const catObj = store.categoryMap.get(post.category);
  const header = document.createElement("header");
  header.className = "article-header";

  const meta = document.createElement("div");
  meta.className = "card-meta";

  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = catObj ? t(catObj.label) : post.category;

  const date = document.createElement("time");
  date.textContent = post.date || "";

  meta.append(badge, date);

  const authorIds = getPostAuthorIds(post);
  if (authorIds.length > 0) {
    const sep = document.createElement("span");
    sep.textContent = "·";
    meta.appendChild(sep);

    const authorGroup = document.createElement("span");
    authorGroup.className = "meta-author-group";

    authorIds.forEach((id, idx) => {
      const entry = store.memberMap.get(id);
      const nameText = entry ? t(entry.name) : id;
      const affilText = entry ? t(entry.affiliation) : "";
      const labelText = affilText ? `${nameText} (${affilText})` : nameText;

      if (store.memberMap.has(id)) {
        const authorBtn = document.createElement("button");
        authorBtn.type = "button";
        authorBtn.className = "meta-author-link";
        authorBtn.textContent = labelText;
        authorBtn.title = isKo
          ? `${nameText} 글 모아보기`
          : `View articles by ${nameText}`;
        authorBtn.addEventListener("click", () =>
          navigate("archive", "all", null, id)
        );
        authorGroup.appendChild(authorBtn);
      } else {
        const plain = document.createElement("span");
        plain.textContent = labelText;
        authorGroup.appendChild(plain);
      }

      if (idx < authorIds.length - 1) {
        const comma = document.createElement("span");
        comma.textContent = ", ";
        authorGroup.appendChild(comma);
      }
    });

    meta.appendChild(authorGroup);
  }

  const h1 = document.createElement("h1");
  h1.className = "article-title";
  h1.textContent = t(post.title);

  const summary = document.createElement("p");
  summary.className = "card-summary";
  summary.textContent = t(post.summary);

  header.append(meta, h1, summary);

  const body = document.createElement("div");
  body.className = "article-body";
  body.innerHTML = post.bodyHtml || "";

  wrapper.append(header, body);
  container.appendChild(wrapper);

  renderMath(body);
}

function createFilterGroup(labelText, tabs, activeId, onSelect) {
  const group = document.createElement("div");
  group.className = "filter-group";

  const label = document.createElement("span");
  label.className = "filter-label";
  label.textContent = labelText;

  const list = document.createElement("div");
  list.className = "category-tabs";
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", labelText);

  tabs.forEach((tab) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cat-tab";
    const isActive = activeId === tab.id;
    if (isActive) {
      btn.classList.add("active");
    }
    btn.setAttribute("aria-pressed", String(isActive));

    const labelSpan = document.createElement("span");
    labelSpan.textContent = tab.label;
    btn.appendChild(labelSpan);

    if (tab.hint) {
      const hintSpan = document.createElement("span");
      hintSpan.className = "cat-role-hint";
      hintSpan.textContent = tab.hint;
      btn.appendChild(hintSpan);
    }

    const countSpan = document.createElement("span");
    countSpan.className = "cat-count";
    countSpan.textContent = String(tab.count);
    btn.appendChild(countSpan);

    btn.addEventListener("click", () => onSelect(tab.id));
    list.appendChild(btn);
  });

  group.append(label, list);
  return group;
}

export function renderArchiveView(container, store, navigate) {
  if (store.route.post) {
    const targetPost = store.posts.find((p) => p.id === store.route.post);
    renderArticleDetail(container, targetPost, store, navigate);
    return;
  }

  const isKo = store.lang === "ko";
  const activeCat = store.route.category || "all";
  const activeAuthor = store.route.author || "all";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "ARCHIVE";

  const title = document.createElement("h1");
  title.className = "page-title";
  title.textContent = isKo ? "기고글 아카이브" : "Articles Archive";

  container.append(eyebrow, title);

  const authorFilteredPosts =
    activeAuthor === "all"
      ? store.posts
      : store.posts.filter((p) => getPostAuthorIds(p).includes(activeAuthor));

  const categoryFilteredPosts =
    activeCat === "all"
      ? store.posts
      : store.posts.filter((p) => p.category === activeCat);

  const filteredPosts =
    activeCat === "all"
      ? authorFilteredPosts
      : authorFilteredPosts.filter((p) => p.category === activeCat);

  const catCounts = new Map();
  authorFilteredPosts.forEach((p) => {
    catCounts.set(p.category, (catCounts.get(p.category) || 0) + 1);
  });

  const catTabs = [
    {
      id: "all",
      label: isKo ? "전체" : "All",
      count: authorFilteredPosts.length
    },
    ...store.categories.map((cat) => ({
      id: cat.id,
      label: t(cat.label),
      count: catCounts.get(cat.id) || 0
    }))
  ];

  const authorCounts = new Map();
  categoryFilteredPosts.forEach((p) => {
    getPostAuthorIds(p).forEach((aid) => {
      authorCounts.set(aid, (authorCounts.get(aid) || 0) + 1);
    });
  });

  const authorEntities = [...store.members, ...store.organizations];
  if (
    activeAuthor !== "all" &&
    store.memberMap.has(activeAuthor) &&
    !authorEntities.some((e) => e.id === activeAuthor)
  ) {
    authorEntities.push(store.memberMap.get(activeAuthor));
  }

  const authorTabs = [
    {
      id: "all",
      label: isKo ? "전체 필진" : "All Authors",
      count: categoryFilteredPosts.length
    },
    ...authorEntities.map((entity) => ({
      id: entity.id,
      label: t(entity.name),
      hint:
        entity.type === "organization"
          ? isKo
            ? "단체"
            : "Team"
          : entity.active === false
            ? isKo
              ? "비활성"
              : "Past"
            : null,
      count: authorCounts.get(entity.id) || 0
    }))
  ];

  const filterBar = document.createElement("div");
  filterBar.className = "filter-bar";

  filterBar.appendChild(
    createFilterGroup(
      isKo ? "분야" : "Category",
      catTabs,
      activeCat,
      (catId) => navigate("archive", catId, null, activeAuthor)
    )
  );
  filterBar.appendChild(
    createFilterGroup(
      isKo ? "작성자" : "Author",
      authorTabs,
      activeAuthor,
      (authorId) => navigate("archive", activeCat, null, authorId)
    )
  );

  container.appendChild(filterBar);

  const currentCat =
    activeCat !== "all" ? store.categoryMap.get(activeCat) : null;
  const currentAuthor =
    activeAuthor !== "all" ? store.memberMap.get(activeAuthor) : null;

  if (currentCat || currentAuthor) {
    const banner = document.createElement("div");
    banner.className = "category-banner";

    const bannerHeader = document.createElement("div");
    bannerHeader.className = "banner-header";

    const h2 = document.createElement("h2");
    if (currentCat && currentAuthor) {
      h2.textContent = `${t(currentCat.label)} · ${t(currentAuthor.name)}`;
    } else if (currentCat) {
      h2.textContent = t(currentCat.label);
    } else {
      h2.textContent = t(currentAuthor.name);
    }

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "text-link-btn";
    resetBtn.textContent = isKo ? "필터 초기화" : "Reset Filters";
    resetBtn.addEventListener("click", () =>
      navigate("archive", "all", null, "all")
    );

    bannerHeader.append(h2, resetBtn);

    const desc = document.createElement("p");
    if (currentCat && currentAuthor) {
      desc.textContent = isKo
        ? `${t(currentAuthor.name)}의 '${t(currentCat.label)}' 분야 공개 기고글 ${filteredPosts.length}편`
        : `${filteredPosts.length} published article(s) by ${t(currentAuthor.name)} in ${t(currentCat.label)}`;
    } else if (currentCat) {
      desc.textContent = t(currentCat.description);
    } else {
      const affil = t(currentAuthor.affiliation);
      const bio = t(currentAuthor.bio);
      desc.textContent = [affil, bio].filter(Boolean).join(" — ");
    }

    banner.append(bannerHeader, desc);
    container.appendChild(banner);
  }

  if (filteredPosts.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-box";
    if (currentCat && currentAuthor) {
      empty.textContent = isKo
        ? "선택한 분야와 작성자 조건에 맞는 기고글이 없습니다."
        : "No published articles match both the selected category and author.";
    } else if (currentAuthor) {
      empty.textContent = isKo
        ? "해당 작성자(단체)의 공개된 기고글이 없습니다."
        : "No published articles by this author.";
    } else {
      empty.textContent = isKo
        ? "해당 카테고리에 게시된 기고글이 없습니다."
        : "No published articles in this category.";
    }
    container.appendChild(empty);
    return;
  }

  const grid = document.createElement("div");
  grid.className = "card-grid";

  filteredPosts.forEach((post) => {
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

    const cardTitle = document.createElement("h3");
    cardTitle.className = "card-title";
    cardTitle.textContent = t(post.title);

    const summary = document.createElement("p");
    summary.className = "card-summary";
    summary.textContent = t(post.summary);

    const footer = document.createElement("div");
    footer.className = "card-footer";
    footer.textContent = formatAuthors(post);

    const top = document.createElement("div");
    top.append(meta, cardTitle, summary);
    card.append(top, footer);

    const openPost = () =>
      navigate("archive", activeCat, post.id, activeAuthor);
    card.addEventListener("click", openPost);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openPost();
      }
    });

    grid.appendChild(card);
  });

  container.appendChild(grid);
}

import { t, getPostAuthorIds } from "../app.js";

function createEntityPostBox(entityId, store, navigate) {
  const isKo = store.lang === "ko";
  const matchedPosts = store.posts.filter((p) =>
    getPostAuthorIds(p).includes(entityId)
  );

  const postsBox = document.createElement("div");
  postsBox.className = "member-posts-box";

  const postsHeader = document.createElement("div");
  postsHeader.className = "member-posts-header";

  const postsLabel = document.createElement("p");
  postsLabel.className = "member-posts-label";
  postsLabel.textContent = isKo
    ? `기고한 글 (${matchedPosts.length}편)`
    : `Published Articles (${matchedPosts.length})`;
  postsHeader.appendChild(postsLabel);

  if (matchedPosts.length > 0) {
    const viewAllBtn = document.createElement("button");
    viewAllBtn.type = "button";
    viewAllBtn.className = "text-link-btn";
    viewAllBtn.textContent = isKo ? "모아보기 →" : "View all →";
    viewAllBtn.addEventListener("click", () =>
      navigate("archive", "all", null, entityId)
    );
    postsHeader.appendChild(viewAllBtn);
  }

  postsBox.appendChild(postsHeader);

  if (matchedPosts.length === 0) {
    const none = document.createElement("p");
    none.className = "member-affil";
    none.textContent = isKo ? "공개된 기고글이 없습니다." : "No published articles.";
    postsBox.appendChild(none);
    return postsBox;
  }

  const ul = document.createElement("ul");
  ul.className = "member-post-list";

  matchedPosts.forEach((post) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "member-post-link";

    const isCoAuthored = getPostAuthorIds(post).length > 1;
    btn.textContent = isCoAuthored
      ? `· ${t(post.title)} (${isKo ? "공동" : "Co"})`
      : `· ${t(post.title)}`;

    btn.addEventListener("click", () =>
      navigate("archive", "all", post.id, entityId)
    );
    li.appendChild(btn);
    ul.appendChild(li);
  });

  postsBox.appendChild(ul);
  return postsBox;
}

function createEntityCard(entity, store, navigate) {
  const card = document.createElement("article");
  card.className = "card";

  const header = document.createElement("div");
  header.className = "member-header";

  const mono = document.createElement("div");
  mono.className = "monogram";
  mono.textContent = entity.monogram || "CPG";

  const info = document.createElement("div");
  const name = document.createElement("h2");
  name.className = "member-name";
  name.textContent = t(entity.name);

  const affil = document.createElement("p");
  affil.className = "member-affil";
  affil.textContent = t(entity.affiliation);

  info.append(name, affil);
  header.append(mono, info);

  const role = document.createElement("p");
  role.className = "member-role";
  role.textContent = t(entity.role);

  const bio = document.createElement("p");
  bio.className = "card-summary";
  bio.textContent = t(entity.bio);

  const tagList = document.createElement("div");
  tagList.className = "tag-list";
  (entity.interests || []).forEach((interest) => {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = t(interest);
    tagList.appendChild(tag);
  });

  const topBlock = document.createElement("div");
  topBlock.append(header, role, bio, tagList);
  card.append(topBlock, createEntityPostBox(entity.id, store, navigate));
  return card;
}

export function renderMembersView(container, store, navigate) {
  const isKo = store.lang === "ko";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "EDITORIAL BOARD";

  const title = document.createElement("h1");
  title.className = "page-title";
  title.textContent = isKo ? "멤버 소개" : "Members";

  const lead = document.createElement("p");
  lead.className = "page-lead";
  lead.textContent = isKo
    ? "중부경(CPG)을 함께 운영하는 필진과 공식 공동 명의의 공개 기고 이력입니다."
    : "Meet the editors behind ChungPuGyeong (CPG) and explore their individual and collective articles.";

  container.append(eyebrow, title, lead);

  const grid = document.createElement("div");
  grid.className = "card-grid";
  store.members.forEach((member) => {
    grid.appendChild(createEntityCard(member, store, navigate));
  });
  container.appendChild(grid);

  if (store.organizations.length > 0) {
    const orgHeader = document.createElement("div");
    orgHeader.className = "section-header";

    const orgTitle = document.createElement("h2");
    orgTitle.className = "section-title";
    orgTitle.textContent = isKo ? "단체 명의 발행" : "Collective Publications";

    orgHeader.appendChild(orgTitle);
    container.appendChild(orgHeader);

    const orgStack = document.createElement("div");
    orgStack.className = "org-stack";
    store.organizations.forEach((org) => {
      orgStack.appendChild(createEntityCard(org, store, navigate));
    });
    container.appendChild(orgStack);
  }
}

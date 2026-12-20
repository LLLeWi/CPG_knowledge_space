import { t } from "../app.js";

export function renderAboutView(container, store, navigate) {
  const isKo = store.lang === "ko";
  const about = store.about || {};

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = t(about.eyebrow) || "ABOUT";

  const title = document.createElement("h1");
  title.className = "page-title";
  title.textContent = t(about.title);

  const lead = document.createElement("p");
  lead.className = "page-lead";
  lead.textContent = t(about.lead);

  container.append(eyebrow, title, lead);

  const principles = Array.isArray(about.principles) ? about.principles : [];
  if (principles.length > 0) {
    const grid = document.createElement("div");
    grid.className = "card-grid";

    principles.forEach((item) => {
      const card = document.createElement("section");
      card.className = "card";

      const h3 = document.createElement("h3");
      h3.className = "card-title";
      h3.textContent = t(item.title);

      const p = document.createElement("p");
      p.className = "card-summary";
      p.textContent = t(item.body);

      card.append(h3, p);
      grid.appendChild(card);
    });

    container.appendChild(grid);
  }

  const catHeader = document.createElement("div");
  catHeader.className = "section-header";

  const catTitle = document.createElement("h2");
  catTitle.className = "section-title";
  catTitle.textContent = isKo ? "탐구 영역 체계" : "Research Categories";

  catHeader.appendChild(catTitle);
  container.appendChild(catHeader);

  const catGrid = document.createElement("div");
  catGrid.className = "card-grid";

  store.categories.forEach((cat) => {
    const card = document.createElement("section");
    card.className = "card card-clickable";

    const h3 = document.createElement("h3");
    h3.className = "card-title";
    h3.textContent = t(cat.label);

    const desc = document.createElement("p");
    desc.className = "card-summary";
    desc.textContent = t(cat.description);

    card.append(h3, desc);
    card.addEventListener("click", () => navigate("archive", cat.id));
    catGrid.appendChild(card);
  });

  container.appendChild(catGrid);
}

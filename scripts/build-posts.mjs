import fs from "node:fs";
import path from "node:path";

const POSTS_DIR = path.resolve("./content/posts");
const OUTPUT_FILE = path.resolve("./data/posts.json");
const CATEGORIES_FILE = path.resolve("./data/categories.json");
const MEMBERS_FILE = path.resolve("./data/members.json");

function loadValidIds() {
  const categories = JSON.parse(fs.readFileSync(CATEGORIES_FILE, "utf-8"));
  const members = JSON.parse(fs.readFileSync(MEMBERS_FILE, "utf-8"));
  return {
    categoryIds: new Set(categories.map((c) => c.id)),
    memberIds: new Set(members.map((m) => m.id))
  };
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: raw };
  }

  const meta = {};
  const lines = match[1].split(/\r?\n/);
  let currentArrayKey = null;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    if (currentArrayKey && /^-\s+/.test(trimmed)) {
      const itemVal = trimmed
        .replace(/^-\s+/, "")
        .trim()
        .replace(/^["']|["']$/g, "");
      if (itemVal) meta[currentArrayKey].push(itemVal);
      continue;
    }

    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) {
      currentArrayKey = null;
      continue;
    }

    const key = trimmed.slice(0, colonIdx).trim();
    const val = trimmed.slice(colonIdx + 1).trim();

    if (val === "") {
      const nextLine = lines
        .slice(i + 1)
        .find((l) => l.trim() && !l.trim().startsWith("#"));
      if (nextLine && /^-\s+/.test(nextLine.trim())) {
        meta[key] = [];
        currentArrayKey = key;
      } else {
        meta[key] = "";
        currentArrayKey = null;
      }
      continue;
    }

    currentArrayKey = null;

    if (val.startsWith("[") && val.endsWith("]")) {
      try {
        meta[key] = JSON.parse(val);
        continue;
      } catch {
        meta[key] = val
          .slice(1, -1)
          .split(",")
          .map((s) => s.trim().replace(/^["']|["']$/g, ""))
          .filter(Boolean);
        continue;
      }
    }

    if (val === "true") {
      meta[key] = true;
    } else if (val === "false") {
      meta[key] = false;
    } else {
      meta[key] = val.replace(/^["']|["']$/g, "");
    }
  }

  return { meta, body: match[2] };
}

function normalizeAuthorIds(meta) {
  const raw = meta.authorIds ?? meta.authorId;
  let list = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === "string" && raw.trim()) {
    list = raw.split(",");
  }
  return [...new Set(list.map((id) => String(id).trim()).filter(Boolean))];
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function markdownToHtml(md) {
  const tokens = [];
  const stash = (html) => {
    const id = `@@TOKEN_${tokens.length}@@`;
    tokens.push(html);
    return id;
  };

  let text = md.replace(/```(\w*)\r?\n([\s\S]*?)```/g, (_, lang, code) => {
    const cls = lang ? ` class="language-${escapeHtml(lang)}"` : "";
    return stash(`<pre><code${cls}>${escapeHtml(code.trimEnd())}</code></pre>`);
  });

  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (full) => stash(full));
  text = text.replace(/\$([^\n$]+?)\$/g, (full) => stash(full));
  text = text.replace(/`([^`\n]+?)`/g, (_, code) =>
    stash(`<code>${escapeHtml(code)}</code>`)
  );

  const blocks = text.split(/\r?\n\r?\n+/);
  const htmlBlocks = blocks.map((block) => {
    const b = block.trim();
    if (!b) return "";
    if (/^@@TOKEN_\d+@@$/.test(b)) return b;

    if (b.startsWith("### ")) return `<h3>${formatInline(b.slice(4))}</h3>`;
    if (b.startsWith("## ")) return `<h2>${formatInline(b.slice(3))}</h2>`;
    if (b.startsWith("# ")) return `<h1>${formatInline(b.slice(2))}</h1>`;

    if (b.startsWith("> ")) {
      const quoteText = b
        .split(/\r?\n/)
        .map((l) => l.replace(/^>\s?/, ""))
        .join("<br />");
      return `<blockquote>${formatInline(quoteText)}</blockquote>`;
    }

    if (/^[-*]\s+/.test(b)) {
      const items = b
        .split(/\r?\n/)
        .map((l) => `<li>${formatInline(l.replace(/^[-*]\s+/, ""))}</li>`)
        .join("");
      return `<ul>${items}</ul>`;
    }

    return `<p>${formatInline(b.replace(/\r?\n/g, " "))}</p>`;
  });

  let result = htmlBlocks.filter(Boolean).join("\n");
  tokens.forEach((original, idx) => {
    result = result.replace(`@@TOKEN_${idx}@@`, () => original);
  });

  return result;
}

function formatInline(str) {
  return str
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}

function build() {
  if (!fs.existsSync(POSTS_DIR)) {
    fs.mkdirSync(POSTS_DIR, { recursive: true });
  }

  const { categoryIds, memberIds } = loadValidIds();
  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"));

  const publishedPosts = [];
  const seenPostIds = new Set();

  for (const file of files) {
    const fullPath = path.join(POSTS_DIR, file);
    const raw = fs.readFileSync(fullPath, "utf-8");
    const { meta, body } = parseFrontmatter(raw);

    if (meta.status !== "published") {
      console.log(`[SKIP] 비공개 원고 제외: ${file} (status=${meta.status || "none"})`);
      continue;
    }

    const authorIds = normalizeAuthorIds(meta);

    if (!meta.id || !meta.title || !meta.category || authorIds.length === 0) {
      throw new Error(
        `[빌드 오류] ${file}에 필수 필드(id, title, category, authorIds/authorId)가 누락되었습니다.`
      );
    }

    if (seenPostIds.has(meta.id)) {
      throw new Error(
        `[중복 ID 오류] ${file}의 id("${meta.id}")가 이미 다른 원고에서 사용 중입니다.`
      );
    }
    seenPostIds.add(meta.id);

    if (!categoryIds.has(meta.category)) {
      throw new Error(
        `[카테고리 오류] ${file}의 category("${meta.category}")가 data/categories.json에 없습니다.`
      );
    }

    for (const aid of authorIds) {
      if (!memberIds.has(aid)) {
        throw new Error(
          `[필진 오류] ${file}의 작성자 ID("${aid}")가 data/members.json에 없습니다.`
        );
      }
    }

    publishedPosts.push({
      id: meta.id,
      title: {
        ko: meta.title,
        en: meta.titleEn || meta.title
      },
      summary: {
        ko: meta.summary || "",
        en: meta.summaryEn || meta.summary || ""
      },
      authorIds,
      category: meta.category,
      date: meta.date || "1970-01-01",
      status: "published",
      featured: Boolean(meta.featured),
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      bodyHtml: markdownToHtml(body)
    });
  }

  publishedPosts.sort((a, b) => new Date(b.date) - new Date(a.date));
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(publishedPosts, null, 2), "utf-8");
  console.log(`[DONE] 총 ${publishedPosts.length}편의 공개 기고글이 data/posts.json에 반영되었습니다.`);
}

build();

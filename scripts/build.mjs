import { readFile, writeFile, mkdir, cp } from "node:fs/promises";
const entries = JSON.parse(
  await readFile(new URL("../content/entries.json", import.meta.url), "utf8"),
);
const out = new URL("../_site/", import.meta.url);
const esc = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const date = (text) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(text));
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const topics = [...new Set(entries.flatMap((e) => e.topics))];
const icon = (name) =>
  ({
    book: '<path d="M3 4h6a4 4 0 0 1 3 1.5A4 4 0 0 1 15 4h6v15h-6a4 4 0 0 0-3 1.5A4 4 0 0 0 9 19H3z"/><path d="M12 6v14"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    grid: '<rect x="4" y="4" width="6" height="16" rx="1"/><rect x="14" y="4" width="6" height="16" rx="1"/>',
    list: '<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
  })[name] || "";
const svg = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${icon(name)}</svg>`;
const header = (prefix) =>
  `<a class="skip" href="#main">Skip to content</a><header class="topbar"><a class="wordmark" href="${prefix}index.html">${svg("book")}<span>Commonplace<span class="wordmark-dot">.</span></span></a><nav aria-label="Main"><a href="${prefix}index.html#collection">The collection</a><a href="${prefix}index.html#about">A note from the shelf</a></nav><span class="owner">PAUL OH’S READING ROOM</span></header>`;
const footer = (prefix) =>
  `<footer class="footer"><a href="${prefix}index.html" class="footer-brand">Commonplace.</a><span>A personal collection by Paul Oh.</span><a href="https://github.com/ohpaul/reading-library">View the source</a></footer>`;
function shell({ title, description, body, prefix = "", page = "library" }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f6f5f1"><title>${esc(title)} · Commonplace</title><meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="${page === "reader" ? "article" : "website"}"><link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${prefix}assets/style.css"><script src="${prefix}assets/app.js" defer></script></head><body data-page="${page}"><div class="page">${header(prefix)}${body}${footer(prefix)}</div></body></html>`;
}
function cover(e) {
  return `<div class="book book-${esc(e.cover)}" aria-hidden="true"><div class="book-face"><span class="book-eyebrow">${esc(e.author)}<br><span>${esc(e.kind)}</span></span><span class="book-title">${e.coverTitle.split("<br>").map(esc).join("<br>")}</span><span class="cover-art"><i></i><i></i><i></i></span><span class="book-bottom">${e.cover === "wu" ? "ON BUILDING TRUST AT SCALE" : "A FIELD GUIDE TO STARTING SMALL"}</span></div><span class="book-pages"></span></div>`;
}
function card(e) {
  const search = [
    e.title,
    e.author,
    e.curator,
    e.description,
    ...e.topics,
    ...e.sections.flatMap((s) => [
      s.title,
      ...s.paragraphs,
      ...(s.bullets || []),
    ]),
  ].join(" ");
  return `<article class="entry-card" data-id="${esc(e.id)}" data-topics="${esc(JSON.stringify(e.topics))}" data-search="${esc(search)}"><a class="entry-link" href="read/${esc(e.id)}.html" aria-label="${esc(e.title)} by ${esc(e.author)}"><div class="book-stage">${cover(e)}<span class="open-label">Open reading notes</span></div><div class="entry-info"><div class="entry-topline"><span>${esc(e.kind)} · ${e.minutes} min read</span><span class="read-indicator" data-read="${esc(e.id)}" hidden>Read</span></div><h2>${esc(e.title)}</h2><p class="entry-author">${esc(e.author)} <span> / ${esc(e.curator === e.author ? "Original article" : e.curator)}</span></p><p class="entry-description">${esc(e.description)}</p><div class="tags">${e.topics.map((t) => `<span>${esc(t)}</span>`).join("")}</div></div></a></article>`;
}
await mkdir(out, { recursive: true });
await mkdir(new URL("read/", out), { recursive: true });
await cp(new URL("../assets/", import.meta.url), new URL("assets/", out), {
  recursive: true,
});
const body = `<main id="main"><section class="intro"><div class="intro-copy"><p class="eyebrow">A PERSONAL COMMONPLACE BOOK</p><h1>A library of things<br><em>worth keeping.</em></h1><p class="intro-deck">Ideas to come back to. Essays, conversations, and useful ways of seeing the world, collected in one quiet corner of the internet.</p><div class="intro-bottom"><span class="initial-seal" aria-hidden="true">po</span><span>Collected by Paul Oh<br><span class="muted">An ongoing collection, since 2026</span></span></div></div><div class="intro-note"><span class="note-star" aria-hidden="true">✳</span><p>Less scrolling.<br>More returning.</p><span>A place for the good stuff.</span></div></section><section id="collection" aria-label="The collection"><div class="collection-head"><div><p class="eyebrow">THE COLLECTION</p><p class="collection-count"><span id="result-count">${entries.length} pieces</span> on the shelf</p></div><div class="tools" hidden><label class="search">${svg("search")}<input type="search" aria-label="Search the library" placeholder="Find an idea, person, or topic…" autocomplete="off"><kbd>/</kbd></label><div class="view-switch" role="group" aria-label="Collection layout"><button type="button" aria-label="Shelf view" aria-pressed="true">${svg("grid")}</button><button type="button" aria-label="List view" aria-pressed="false">${svg("list")}</button></div></div></div><div class="filters" aria-label="Filter by topic" hidden><button type="button" class="filter" data-topic="all" aria-pressed="true">All pieces <span>${entries.length}</span></button>${topics.map((t) => `<button type="button" class="filter" data-topic="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join("")}</div><div id="entries" data-view="shelf">${entries.map(card).join("")}</div><div class="empty" hidden><span aria-hidden="true">∅</span><h2>Nothing on this shelf yet.</h2><p>Try another word or make a little more room in your search.</p><button type="button" id="reset">Clear search and filters</button></div><p id="search-status" class="sr-only" aria-live="polite"></p><noscript><p class="small">All entries are available below. Enable JavaScript to search and filter.</p></noscript></section><section class="about" id="about"><span class="eyebrow">A NOTE FROM THE SHELF</span><div><h2>Some things deserve<br>a second reading.</h2><p>This is a growing collection of things I want to return to. Each piece keeps its source close by, with readable notes that make the ideas easier to find again.</p><p class="about-footnote">Collected here for reference. A place on the shelf is a mark of interest, rather than agreement with every claim.</p></div></section></main>`;
await writeFile(
  new URL("index.html", out),
  shell({
    title: "Paul Oh’s reading library",
    description:
      "A personal library of essays, conversations, and ideas worth returning to.",
    body,
  }),
);
for (const e of entries) {
  const sections = e.sections
    .map(
      (s, i) =>
        `<section class="reading-section" id="${slug(s.title)}"><span class="section-index" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><h2>${esc(s.title)}</h2>${s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}${s.bullets?.length ? `<ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}</section>`,
    )
    .join("");
  const content = `<main id="main" class="reader-main"><div class="reader-topline"><a class="back-link" href="../index.html#collection">Back to library</a><span>${esc(e.kind)} · ${e.minutes} min read</span></div><div class="reader-layout"><aside class="contents"><p class="eyebrow">IN THIS PIECE</p><nav aria-label="Contents">${e.sections.map((s, i) => `<a href="#${slug(s.title)}"><span>${String(i + 1).padStart(2, "0")}</span>${esc(s.title)}</a>`).join("")}<a href="#sources"><span>+</span>Sources & originals</a></nav><p class="storage-note">Reading status is saved only in this browser.</p></aside><article class="reader-article"><header class="article-header"><p class="eyebrow">READING NOTES / ${esc(e.kind.toUpperCase())}</p><h1>${esc(e.title)}</h1><p class="article-lead">${esc(e.lead)}</p><div class="byline"><span class="author-avatar" aria-hidden="true">${esc(
    e.author
      .split(" ")
      .map((n) => n[0])
      .join(""),
  )}</span><div><strong>${esc(e.author)}</strong><span>${esc(date(e.date))}${e.curator !== e.author ? " · Curated by " + esc(e.curator) : ""}</span></div><button type="button" class="read-button" data-toggle-read="${esc(e.id)}" aria-pressed="false" hidden>${svg("check")}<span>Mark as read</span></button></div><div class="tags">${e.topics.map((t) => `<span>${esc(t)}</span>`).join("")}</div></header><div class="editor-note"><strong>About these notes</strong><p>${esc(e.context)}</p></div><div class="article-body">${sections}</div><section class="sources" id="sources"><p class="eyebrow">KEEP THE SOURCE CLOSE</p><h2>Sources & originals</h2><p class="original-title">${esc(e.originalTitle)}</p><a class="source-link" href="${esc(e.source)}">${esc(e.sourceLabel)}</a><a class="source-link secondary" href="${esc(e.relatedSource)}">${esc(e.relatedLabel)}</a>${e.images.length ? `<details class="source-images"><summary>Original image panels</summary><p>Both panels are preserved here at their original resolution. Select an image to view it full size.</p><div>${e.images.map((img, i) => `<a href="../assets/${esc(img.file)}" aria-label="Open original panel ${i + 1} full size"><img src="../assets/${esc(img.file)}" width="1080" height="1350" alt="${esc(img.alt)}" loading="lazy"></a>`).join("")}</div><p class="image-credit">Images by Founder Mode, from the linked post.</p></details>` : ""}</section><div class="reader-end"><span class="end-mark" aria-hidden="true">✳</span><p>A good place to come back to.</p><a href="../index.html#collection">Browse the collection</a></div></article></div></main>`;
  await writeFile(
    new URL(`read/${e.id}.html`, out),
    shell({
      title: e.title,
      description: e.description,
      body: content,
      prefix: "../",
      page: "reader",
    }),
  );
}
await writeFile(
  new URL("404.html", out),
  shell({
    title: "That page is not on the shelf",
    description: "Return to Paul’s library.",
    prefix: "/reading-library/",
    body: '<main id="main" class="not-found"><p class="eyebrow">A MISPLACED PAGE</p><h1>Not on this shelf.</h1><p>This page may have moved. The collection is a good place to start.</p><a class="source-link" href="/reading-library/">Back to the library</a></main>',
  }),
);
await writeFile(new URL(".nojekyll", out), "");
console.log(`Built ${entries.length} entries into _site/`);

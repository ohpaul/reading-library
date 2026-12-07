import { readFile, writeFile, mkdir, cp, rm } from "node:fs/promises";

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
const topics = [...new Set(entries.flatMap((entry) => entry.topics))];

function shell({ title, body, prefix = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="stylesheet" href="${prefix}assets/style.css">
<script src="${prefix}assets/app.js" defer></script>
</head>
<body>
${body}
<footer><a href="https://github.com/ohpaul/reading-library">GitHub</a></footer>
</body>
</html>`;
}

function entryHTML(entry) {
  const search = [
    entry.title,
    entry.author,
    entry.curator,
    ...entry.topics,
    ...entry.sections.flatMap((section) => [
      section.title,
      ...section.paragraphs,
      ...(section.bullets || []),
    ]),
  ].join(" ");
  return `<article class="entry-card" data-id="${esc(entry.id)}" data-topics="${esc(JSON.stringify(entry.topics))}" data-search="${esc(search)}">
<h2><a href="read/${esc(entry.id)}.html">${esc(entry.title)}</a></h2>
<p>${esc(entry.author)} · ${esc(date(entry.date))} <span data-read="${esc(entry.id)}" hidden>· Read</span></p>
<p>${entry.topics.map(esc).join(" · ")}</p>
</article>`;
}

// Only remove this generator's output directory; source content stays separate.
await rm(out, { recursive: true, force: true });
await mkdir(new URL("read/", out), { recursive: true });
await cp(new URL("../assets/", import.meta.url), new URL("assets/", out), {
  recursive: true,
});

await writeFile(
  new URL("index.html", out),
  shell({
    title: "Commonplace",
    body: `
<header><h1>Commonplace</h1></header>
<main id="main">
<div class="tools" hidden><label>Search <input type="search" aria-label="Search the library" autocomplete="off"></label></div>
<p class="filters" aria-label="Filter by topic" hidden><button type="button" data-topic="all" aria-pressed="true">All</button> ${topics.map((topic) => `<button type="button" data-topic="${esc(topic)}" aria-pressed="false">${esc(topic)}</button>`).join(" ")}</p>
<p id="search-status" role="status"><span id="result-count">${entries.length} entries</span></p>
<section id="entries" aria-label="Reading entries">${entries.map(entryHTML).join("\n")}</section>
<div class="empty" hidden><p>No results.</p><button type="button" id="reset">Clear search and filters</button></div>
</main>`,
  }),
);

for (const entry of entries) {
  const sections = entry.sections
    .map(
      (
        section,
      ) => `<section class="reading-section" id="${slug(section.title)}">
<h2>${esc(section.title)}</h2>
${section.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join("\n")}
${section.bullets?.length ? `<ul>${section.bullets.map((bullet) => `<li>${esc(bullet)}</li>`).join("\n")}</ul>` : ""}
</section>`,
    )
    .join("\n");
  await writeFile(
    new URL(`read/${entry.id}.html`, out),
    shell({
      title: `${entry.title} | Commonplace`,
      prefix: "../",
      body: `
<header><a href="../index.html">Back to library</a></header>
<main id="main"><article>
<h1>${esc(entry.title)}</h1>
<p>${esc(entry.author)} · ${esc(date(entry.date))}</p>
<p><a href="${esc(entry.source)}">${esc(entry.sourceLabel)}</a></p>
<p><button type="button" data-toggle-read="${esc(entry.id)}" aria-pressed="false" hidden><span>Mark as read</span></button></p>
<details><summary>About these notes</summary><p>${esc(entry.context)}</p><p>Reading status is saved only in this browser.</p></details>
${sections}
<section id="sources"><h2>Sources</h2>
<p>${esc(entry.originalTitle)}</p>
<p><a href="${esc(entry.relatedSource)}">${esc(entry.relatedLabel)}</a></p>
${entry.images.length ? `<details class="source-images"><summary>Original image panels</summary>${entry.images.map((img, i) => `<p><a href="../assets/${esc(img.file)}" aria-label="Open original panel ${i + 1} full size"><img src="../assets/${esc(img.file)}" width="1080" height="1350" alt="${esc(img.alt)}" loading="lazy"></a></p>`).join("\n")}<p>Images by ${esc(entry.curator)}.</p></details>` : ""}
</section>
</article></main>`,
    }),
  );
}
await writeFile(
  new URL("404.html", out),
  shell({
    title: "Page not found | Commonplace",
    prefix: "/reading-library/",
    body: '<main><h1>Page not found</h1><a href="/reading-library/">Back to library</a></main>',
  }),
);
await writeFile(new URL(".nojekyll", out), "");
console.log(`Built ${entries.length} entries into _site/`);

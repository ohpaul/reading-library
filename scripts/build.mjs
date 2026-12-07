import { readFile, writeFile, mkdir, cp, rm } from "node:fs/promises";
import { createHash } from "node:crypto";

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
    ...(text.length === 7 ? {} : { day: "numeric" }),
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(text));
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Asset filenames change with their bytes, so an earlier release cannot supply
// cached styling or scripts to new HTML.
const styleBytes = await readFile(
  new URL("../assets/style.css", import.meta.url),
);
const scriptBytes = await readFile(
  new URL("../assets/app.js", import.meta.url),
);
const fingerprint = (bytes) =>
  createHash("sha256").update(bytes).digest("hex").slice(0, 12);
const styleFile = `style.${fingerprint(styleBytes)}.css`;
const scriptFile = `app.${fingerprint(scriptBytes)}.js`;

function shell({ title, body, prefix = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="stylesheet" href="${prefix}assets/${styleFile}">
<script src="${prefix}assets/${scriptFile}" defer></script>
</head>
<body>
${body}
</body>
</html>`;
}

function entryHTML(entry) {
  return `<article class="entry-card" data-id="${esc(entry.id)}">
<h2><a href="read/${esc(entry.id)}.html">${esc(entry.title)}</a></h2>
<div class="entry-meta"><span>${esc(entry.author)}<span data-read="${esc(entry.id)}" hidden> · Read</span></span>
<time datetime="${esc(entry.date)}">${esc(date(entry.date))}</time></div>
</article>`;
}

// Only remove this generator's output directory; source content stays separate.
await rm(out, { recursive: true, force: true });
await mkdir(new URL("read/", out), { recursive: true });
await cp(new URL("../assets/", import.meta.url), new URL("assets/", out), {
  recursive: true,
});

await writeFile(new URL(`assets/${styleFile}`, out), styleBytes);
await writeFile(new URL(`assets/${scriptFile}`, out), scriptBytes);

await writeFile(
  new URL("index.html", out),
  shell({
    title: "Library",
    body: `
<header class="library-header"><h1>Library</h1><span class="entry-count">${entries.length} entries</span></header>
<main id="main">
<section id="entries" aria-label="Reading entries">${entries.map(entryHTML).join("\n")}</section>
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
      title: `${entry.title} | Library`,
      prefix: "../",
      body: `
<header class="reader-header"><a href="../index.html">Back to library</a></header>
<main id="main" class="reader"><article>
<h1>${esc(entry.title)}</h1>
<p class="reader-meta">${esc(entry.author)} · ${esc(date(entry.date))}</p>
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
    title: "Page not found | Library",
    prefix: "/reading-library/",
    body: '<main><h1>Page not found</h1><a href="/reading-library/">Back to library</a></main>',
  }),
);
await writeFile(new URL(".nojekyll", out), "");
console.log(`Built ${entries.length} entries into _site/`);

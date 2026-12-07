# Commonplace

Paul Oh’s personal reading library. Public, fast, and hosted on GitHub Pages.

**Read:** https://ohpaul.github.io/reading-library/

Two initial entries:

- Scott Wu on enterprise sales, with notes covering both image panels and full-resolution originals.
- David Ch on consumer apps, with structured notes from the full X Article.

## Browse

Search titles, authors, topics, and the full notes. Combine search with a topic filter, switch between shelf and list views, or press `/` to search. Each entry has a direct reading URL and links to its original sources. Marking an entry as read saves status only in the current browser, without an account or cross-device sync. Core browsing and reading work without JavaScript.

## Add a piece

Send a source link to the agent working on this repo, or edit `content/entries.json` directly. Each record contains:

- A unique lowercase `id`, `title`, `author`, `curator`, `kind`, publication `date`, and `saved` date.
- `topics`, a short `description`, a `lead`, reading `minutes`, and source URLs/labels.
- `originalTitle` and `context` for attribution and the source’s limitations.
- `sections`: each with `title`, `paragraphs`, and optional `bullets`.
- `coverTitle`, with optional `<br>` breaks, and `cover`: `wu` or `david` selects a cover treatment.
- Optional `images`, each with a `file` in `assets/` and descriptive `alt` text.

Read the full source before writing notes. Keep them paraphrased, preserve the source link, attribute reported claims, and distinguish a source’s promotion from independent advice. Keep original image bytes unchanged when explicitly requested. Titles on the illustrative covers are editorial labels for the notes, not published book titles.

The build discovers topics and creates a page at `read/<id>.html`. Commit the content and assets to `main`; GitHub Actions builds, runs desktop/mobile E2E, and publishes only if checks pass. Update the seeded-entry acceptance assertions when adding entries; they intentionally pin the current collection.

## Local preview

```sh
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:4179/reading-library/. Port 4179 is reserved for this project; the server fails if it is already occupied. Assets are relative, including reader pages, to support the GitHub project subpath.

## Verification

```sh
npx playwright install chromium --only-shell
npm run test:e2e
npx playwright show-report
```

On Paul’s Mac, to use the already-installed dedicated headless shell rather than a Chrome app:

```sh
HEADLESS_SHELL=/Users/pauloh/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell npm run test:e2e
```

For the live site, set `TEST_BASE_URL=https://ohpaul.github.io/reading-library/`. Every test produces a replayable trace. CI retains the HTML report and traces as the `reading-library-e2e` artifact for 30 days. `verification/` contains inspected screenshots and a durable verification record. Screenshots on Paul’s Mac use `~/.local/bin/shot`, without automating Arc or launching Google Chrome.

## Implementation

Node’s built-in modules generate `_site/` from `content/entries.json` and `assets/`. No runtime dependencies, database, account, analytics, external fonts, or remote image requests are required. Playwright is a development-only dependency. Styling uses system fonts: Iowan Old Style or Baskerville when available, with Palatino/Georgia fallbacks. Covers are CSS illustrations.

The collection design draws from Shane Mac’s library, The Visible Shelf’s physical covers, and Are.na’s quiet organization. Research notes and decisions are in [DESIGN.md](DESIGN.md).

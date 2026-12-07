# Library

Paul Oh’s personal reading library. Public, fast, and hosted on GitHub Pages.

**Read:** https://ohpaul.com/reading-library/

The collection includes:

- Scott Wu on enterprise sales, with notes covering both image panels and full-resolution originals.
- David Ch on consumer apps, with structured notes from the full X Article.
- Paul Graham’s “Maker’s Schedule, Manager’s Schedule,” with concise notes and the original essay linked.

## Browse

The home page lists titles, authors, and publication dates in a single column. Open a title to read the notes and access the source. There is no search bar or topic filter. Marking an entry as read saves status only in the current browser, without an account or cross-device sync. Core browsing and reading work without JavaScript.

## Add a piece

Send a source link to the agent working on this repo, or edit `content/entries.json` directly. Each record contains:

- A unique lowercase `id`, `title`, `author`, `curator`, `kind`, publication `date` (YYYY-MM-DD, or YYYY-MM when only the month is known), and `saved` date.
- `topics`, a short `description`, a `lead`, reading `minutes`, and source URLs/labels.
- `originalTitle` and `context` for attribution and the source’s limitations.
- `sections`: each with `title`, `paragraphs`, and optional `bullets`.
- Optional `images`, each with a `file` in `assets/` and descriptive `alt` text.

Read the full source before writing notes. Keep them paraphrased, preserve the source link, attribute reported claims, and distinguish a source’s promotion from independent advice. Keep original image bytes unchanged when explicitly requested.

The build creates a page at `read/<id>.html`. Commit the content and assets to `main`; GitHub Actions builds, runs desktop/mobile E2E, and publishes only if checks pass. Update the seeded-entry acceptance assertions when adding entries; they intentionally pin the current collection.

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

Node’s built-in modules generate `_site/` from `content/entries.json` and `assets/`. No runtime dependencies, database, account, analytics, external fonts, or remote image requests are required. Playwright is a development-only dependency. The site uses one serif font family, Georgia, throughout. Text, links, borders, and controls are black, white, or gray, with consistent margins, aligned metadata, and thin row separators. There are no decorative covers, custom fonts, introductory copy, or shelf note.

Paul requested the simplified presentation after reviewing the initial version. See [DESIGN.md](DESIGN.md).

Stylesheets and scripts use content-hashed filenames in generated HTML, so new releases do not reuse older cached assets. The unversioned files remain available for previously cached HTML.

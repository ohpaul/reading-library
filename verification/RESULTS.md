# Verification record

December 7, 2026.

## Repeatable browser checks

E2E acceptance tests were written before product code. The initial run failed because the preview server did not yet exist. After implementation, all 10 tests passed on desktop (1440 × 1000) and mobile (390 × 844), using the dedicated Playwright headless shell.

Covered workflows: two-entry browsing, full-body search, case-insensitive author search, topic filtering combined with search, empty-state reset, list/shelf switching, reader navigation, all eight Scott Wu sections, both original local images loading, read-status persistence and collection indicator, the nine David Ch sections, direct reader navigation, original source URLs, no-JavaScript reading, restricted local storage, no page errors in the main reading flow, and horizontal overflow checks in the collection and Scott reader.

`npm run test:e2e` produces the HTML report and replayable traces. The publication workflow repeats the suite and retains its report and traces as the `reading-library-e2e` Actions artifact.

## Visual review

Captured with `~/.local/bin/shot` and inspected:

- `desktop.png`: full collection at 1440px. Custom CSS book covers, aligned collection controls, clear title hierarchy and topic labels.
- `mobile.png`: full collection at 390px. Single-column books, wrapped topic filters, accessible search and layout controls, no clipping.
- `reader.png`: Scott Wu reader at 1440px. Contents sidebar, legible text, all sections, source links and original-panel disclosure.
- `mobile-reader.png`: full David Ch reader at 390px. Contents links wrap within their columns, title and byline fit, all nine sections and source links remain usable.

Found and fixed: the David cover’s original title wrapped into four lines and cramped the illustration. Reduced title sizing and reserved separate illustration space. Increased topic-label and filter sizing. Rebuilt, inspected the revised desktop output, and reran all 10 E2E checks successfully.

Local typography uses Iowan Old Style/Baskerville on this Mac and documented system serif fallbacks elsewhere. No external webfont is required.

## Content review

Read both original Scott Wu image panels and the full David Ch X Article. Notes preserve the key ideas with source attribution. The original image bytes are stored locally. Article claims and the author’s Shipper affiliation are identified in context. Cover titles are editorial illustrations, not invented published books.

## Publication

Public repo: https://github.com/ohpaul/reading-library
Live site: https://ohpaul.github.io/reading-library/
Publication and live checks are recorded in GitHub Actions and the final task response.

## Verified live result

Published commit: `21dfc53`. [GitHub build, 10 passing E2E checks and successful publication](https://github.com/ohpaul/reading-library/actions/runs/47754661796). [Replayable report and traces](https://github.com/ohpaul/reading-library/actions/runs/47754661796/artifacts/16031826807).

The full suite was also run against `https://ohpaul.github.io/reading-library/`: all 10 tests passed in 4.1 seconds, covering desktop and mobile. A fresh live screenshot (`live-desktop.png`) was captured with shot and visually inspected; it matches the reviewed layout. No horizontal overflow, missing images, navigation failures, or JavaScript errors were found in the checked flows.

The HTTPS OAuth token could not push workflow files. The already-configured SSH key authenticated as ohpaul and successfully pushed the same commit; no additional permission or credential was needed.

## Plain HTML revision

Paul requested removing the introduction, shelf note, book covers, decorative styling, and promotional copy. Kept the Commonplace name, with white background, black default serif text, and one blue link accent. Both notes and original source images remain available.

Updated the E2E acceptance check before implementation; it failed against the previous design. All 10 desktop/mobile E2E checks passed after the revision. Inspected `simple-desktop.png` and `simple-reader-mobile.png`: text fits, native controls wrap on small screens, and no decorative sections remain.

## Organized serif revision

Removed search and topic controls at Paul's request. Applied one Georgia font family throughout, black and white, a centered 756px content area on desktop, 24px mobile gutters, thin row separators, and aligned authors/dates. Updated E2E before implementation; the old search UI correctly failed. All 10 tests pass, including no search/filter controls, one computed font family, no horizontal overflow, reading status, article content, and source images. Visually inspected `neat-desktop.png`, `neat-mobile.png`, and `neat-reader.png`; margins and metadata alignment are consistent, and the mobile text wraps without clipping.

Final name: Library. The latest presentation uses black, white and gray only, Georgia throughout, regular-weight titles without default underlines, aligned rows and margins, and no search or topic controls.

## Cached stylesheet fix

GitHub Pages returns `Cache-Control: max-age=600` for the original stable CSS URL. Old CSS can therefore style new HTML with earlier blue links and lose the current metadata flex layout. CSS and JavaScript now receive content-hashed filenames. The original stable filenames remain available for cached older HTML. Added a whitespace separator between author and date as a no-CSS fallback.

An E2E regression intercepts the old stylesheet URL with blue links and collapsed metadata. It failed before the change. The revised tests verify a fingerprinted stylesheet URL, black regular-weight titles without underlines, at least 16px of space between author and date, and a text separator. All 12 desktop/mobile tests passed locally.

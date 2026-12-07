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

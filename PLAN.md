# Reading library implementation plan

**Goal:** Publish Paul's personal reading library, including both supplied sources.
**Architecture:** Structured JSON content generates static HTML; progressive enhancement adds search, topic filtering, shelf/list layouts, and local reading status.
**Tech stack:** Node built-ins, HTML, CSS, browser JavaScript, Playwright E2E, GitHub Pages.
**Spec:** DESIGN.md.

## Failure modes

- GitHub project subpath breaks assets or direct entry URLs.
- Search misses article body, authors or topics; combined filters fail.
- Empty results strand the reader without a reset action.
- Shelf layout overflows on mobile, or controls lose keyboard access.
- Local storage is unavailable or corrupt; reading remains usable.
- Source images are illegible, omitted or loaded only from X.
- Notes imply independently verified revenue claims or Paul's endorsement.

## Tasks

- [x] Write E2E coverage before product code; establish the expected failure.
- [x] Generate two complete, credited reading entries and their local assets.
- [x] Build a responsive collection and reader, including progressive enhancement.
- [x] Run E2E; inspect screenshots produced by shot; fix observed issues.
- [ ] Create public GitHub repo; configure and deploy Pages; verify the live URL.
- [x] Document adding entries and repeatable checks, retaining a verification report.

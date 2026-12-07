# Paul's reading library

Public personal reading library in ohpaul/reading-library, hosted free on GitHub Pages. Approved in conversation on December 7, 2026. Paul additionally requested research on distinctive libraries shared on X and a more considered UI.

## Approach

Use a static, repository-backed collection. GitHub Pages keeps source and free hosting together. Vercel is an alternative, but adds an unnecessary hosting account. A database and login do not serve the agreed workflow: Paul sends links, and entries are added to the repository.

## Experience

Paul requested a plain HTML presentation after reviewing the first version, referencing Paul Graham's website. Keep Commonplace as the name. Use a white background, black browser-default serif text, and one blue link color (#245a96). Native search and filter controls, a simple list of titles and authors, and single-column reading pages. No intro, shelf note, slogans, covers, cards, decorative icons, animation, or custom fonts. Preserve search, filters, reading status, all article sections, sources, and original images.

## Content

Scott Wu: read both supplied image panels; retain all eight sections as paraphrased notes, preserve both images, and link the Founder Mode post and the David Senra interview.
David Ch: read the full X Article retrieved through FxTwitter, make structured paraphrased notes, link the original post and article. Keep author claims attributed; do not present the title's app count as an independently verified study. Disclose that Shipper is the author's product.

## References reviewed

- Shane Mac's public library, found through https://x.com/ShaneMac/status/2094582528203997514 and visually inspected at https://library.shanemac.com: personal voice, shelf browsing, catalog organization.
- https://thevisibleshelf.com: visually inspected, physicality and individually identifiable covers.
- https://www.are.na: restrained collection organization and typography.
- Matt Montenegro's archive: search source reviewed, visual inspection blocked by Cloudflare; excluded from visual claims.

## Constraints and verification

No Google Chrome app, Arc automation, or CUA. Use the dedicated headless shell for E2E and ~/.local/bin/shot for screenshots. Keep the site usable without JavaScript. Test before implementation with repeatable E2E artifacts. Verify desktop, mobile, reader navigation, search, filters, reset, local reading status, sources and images. Check the published project subpath and direct reader URLs.

# Decisions

## 2026-12-12 — GitHub is the master copy (not Claude Design)
**Why:** The owner chose to make future changes in GitHub with Claude. A Claude Design
re-export would bring back the deleted files and undo the refactor.
**Turned down:** keeping the Claude Design editor plumbing (Tweaks panel, design-system
bundle) so the export could be re-synced.

## 2026-12-12 — Pre-built bundle instead of compiling in the browser
**Why:** The site downloaded the Babel compiler (~3 MB) and developer builds of React,
then compiled 11 files on every visit, on every phone. A build step on Vercel ships
one minified bundle instead. Vercel runs it automatically; nothing changes for the owner.
**Tool:** esbuild (single dependency, fast, no config). **Turned down:** Next.js / Vite —
heavier than this site needs today; revisit with pre-rendering (below).

## 2026-12-12 — React 19.2.8, pinned
**Why:** The live site used React 18.3.1 from a CDN. 19.2.8 is the version the visual
comparison was run with, so what was tested is exactly what ships. The code uses no API
that changed between 18 and 19. Versions are pinned exactly in package.json.

## 2026-12-12 — Remove everything the site doesn't load
**Why:** Owner's instruction. Everything in the repo was publicly downloadable from
laiveai.com, including 51 MB of working files, brochures and older site versions.
Removed files are still on `main` and in Git history.
**Kept on purpose:** the full set of brand design tokens (`src/styles/tokens/`, about 10 KB):
90 of 173 tokens aren't used by today's page, but they are the brand's colour, type and
spacing scale that the planned service pages and blog will use.

## 2026-12-12 — Tweaks panel replaced by `src/lib/settings.js`
**Why:** The panel only appeared inside the Claude Design editor; visitors always saw its
default values. Those values are now plain settings. Removed with it: the copper accent
variant and "replay intro" button (never reachable by visitors).

## 2026-12-12 — No image fallback file
**Why:** `brand-fallback.js` (1.9 MB of base64 images) existed for single-file exports.
It was marked "low priority" but browsers still downloaded it on every visit.

## 2026-12-12 — Visual comparison with stubbed fonts and frozen time
**Why:** Proves a refactor changes no pixels. Fonts, analytics and Cal.com are stubbed so
runs are repeatable; time, random numbers and animations are frozen. The one-off
comparison of the original (in-browser Babel) site used a local copy of React and
pre-compiled JSX in place of the CDN; see the QA report.
**Result (2026-12-12):** 61 of 62 screens pixel-identical to the original. The last one
differs by 14 pixels (at most 5 of 255 colour steps) where the film-grain overlay meets the
phone menu button; the grain's CSS is unchanged and hiding it removes the difference, so it
is browser compositing, not the site. Two original runs also differ on 6 of 62 screens
(product demo timing), which is why the comparison uses two runs of the original.

## Open — pre-render HTML for search engines
Today the HTML has an empty `<div id="root">`; content appears after JavaScript runs.
Google usually handles this, other engines and link previews less so. Next step:
render each page to HTML at build time (react-dom/server) and hydrate. Pick this up
with the first service pages.

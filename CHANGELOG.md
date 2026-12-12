# Changelog

## 2.0.0 — 2026-12-12 · QA, clean-up and refactor (branch `main-copy`)

### Changed
- The site is now built once on Vercel (esbuild) instead of being compiled in every
  visitor's browser. Code downloaded per visit: ~8.4 MB (~4 MB compressed) → 300 KB (90 KB compressed).
- React 18.3.1 from a CDN (developer build) → React 19.2.8 bundled (production build).
  Exact versions are locked in `package-lock.json` with integrity hashes.
- The build keeps translucent `rgba()` colours exactly as written (no 8-digit hex rounding).
- Code split into modules: `src/content` (all wording), `src/lib`, `src/components`,
  `src/layout` (nav, footer, booking), `src/home` (one file per section), `src/pages`.
- Fonts linked directly from the page head (was a three-step `@import` chain).
- The Claude Design "Tweaks" defaults became `src/lib/settings.js`.
- Copyright year in the footer is now automatic.
- Icons are hidden from screen readers unless they are the only content.

### Fixed
- Booking window no longer pulls keyboard focus back to its close button whenever the page re-renders.
- Two testimonials shared the same list key ("AG").
- Side HUD briefly showed "07" sections before correcting to "10".
- Removed a debug message logged on every visit and a 40 ms polling loop at start-up.

### Removed
- Everything the site never loaded (154 files, about 61 MB): uploads, brochures, the company
  profile PDF, design guidelines, slide/social/brochure kits, two older website versions,
  unused logo variants, Claude Design export files. All still available on `main` / in history.
- The 2.2 MB design-system bundle (it also held an outdated second copy of the site),
  the 1.9 MB image-fallback file, the Tweaks panel, the copper accent variant,
  22 unused CSS classes and 3 unused icons.

### New
- `robots.txt`, `sitemap.xml` (generated from `pages.config.mjs`) and a canonical tag.
- Permanent redirects from `/index.html` and every old `/ui_kits/…` address to `/`.
- Security headers and long-term caching for built files (`vercel.json`).
- 32 px favicon (was a 127 KB image) and an iPhone home-screen icon.
- Tests: `npm test` (content + build checks); `VISUAL=1 npm test` adds a browser smoke
  test and a pixel comparison against `main-copy`.
- Docs: `CLAUDE.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, this changelog.

## 1.x — 2026
- Site designed in Claude Design and exported to GitHub; hosted on Vercel.
- Redirect stub replaced by a root page with `<base href>`; social preview card and tags added.

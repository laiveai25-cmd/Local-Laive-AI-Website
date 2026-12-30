# Changelog

## 3.2.1 — 2026-12-30 · The chapter tags stand out

### Changed (the owner's edits in the preview)
- Services: the tag above each heading is a large gold outline with more room under it. The last one reads "We help you:
  AUTOMATE WITH AI", on solid gold.

### Fixed
- Phones: the words have more room, so the bottom bar does not cover the last line under the larger tag; the picture is a
  little smaller for it. The tag stays on one line at every width.
- Phones: the back-to-the-top button covered the end of the last line in some chapters. `touch.py` checks both now.

## 3.2.0 — 2026-12-27 · Services at half speed, one flick per chapter on phones

### Changed
- The services animation takes twice the scrolling, evenly: one click of the mouse wheel moves it exactly half as far.
  Twelve screens of scrolling on laptops (was six), eight on phones (was four).
- Phones and tablets: a hard flick plays one chapter to its end and rests there (We fix, Sell more, Run leaner, Stay in
  control, Automate with AI). A gentle swipe moves through all of them without stopping.

### New
- "Skip" (to Why Laive AI) while the services section is on screen: after the chapter names on laptops, beside the
  light/dark switch on phones.
- A round "Back to the top" button in the bottom right corner of every page, once the first screen has gone by.
- `tests/visual/touch.py`: flicks, gentle swipes, taps and the mouse wheel, with real touch events.

## 3.1.0 — 2026-12-27 · Everything plays by itself

### Changed
- "Play the animation" and "Stop the animation" are gone. The services animation plays as you scroll on every device,
  also where less motion is asked for.
- On those devices the quote now lights up word by word, the process line fills, and sections, the menu and the hero's
  small print fade in; they used to jump straight to the end.
- Phones held sideways get the services animation too, with its own layout, instead of a still picture.

## 3.0.0 — 2026-12-27 · Under two seconds, QA and refactor (branch `main-copy`)

### Changed
- The opening count to 100 is gone. The headline, the line under it and the buttons are there from the first
  paint; the copper mark, the chips and the gold particles come in around them.
- Loading, slow 4G phone: headline 4.5 s → 0.9 s, buttons 5.5 s → 0.9 s (`tests/visual/speed.py`).
- Fonts are served from our own site (36 KB for the two
  the first screen needs) instead of Google, with stand-ins of the same width until they arrive.
- The styles of the first screen are written into the page; the services drawing is a file of its own, loaded once
  the page has settled.
- "Book a demo" buttons are real links to the booking page, so they work before the script has loaded and without
  it; the booking window opens as before.
- All wording moved to `src/content/`; every page shares one frame (`src/layout/PageShell.jsx`) and one HTML
  template; titles and descriptions are in `pages.config.mjs`. Ready for case studies and a blog.
- Visitor statistics use the script address Vercel documents today.

### Fixed
- The page behind the menu and the booking window could still be scrolled.
- Keyboard users could tab out of the booking window into the page behind, the menu never received the keyboard,
  and closing either lost their place.
- After "Play the animation", the gold progress line at the top was wrong (48% shown at 35%) and other
  scroll-driven parts worked from old positions.
- Search engines and visitors without scripts read the headline figure as "0%".
- The picture shown when the site is shared still said "Outcome as a Service".
- The light/dark button told screen readers the opposite of what it showed in light mode.
- As "60%" counted up it squeezed the text beside it onto more lines and pushed the page below down by up to 55px.
- "SCROLL" under the hero stood a little right of centre.
- Phone numbers in the contact card were 42px tall to tap; now 44px or more.
- Browsers from before autumn 2022 fell back to an oversized "Response within one business day" line.

### New
- Skip link for keyboard users, a proper heading for the services section, structured company data for Google,
  and a `Content-Security-Policy` header with safe basics.
- Tests: loading speed, windows and focus, no-script view, adding pages, one place for the year, wording in content.

## 2.3.0 — 2026-12-27 · The owner's comments on the preview (branch `main-copy`)

### Changed
- Hero: "An AI-Native IT Advisory & Implementation Software Firm" in bold, new paragraph, and "Growth as a Service —
  nothing less." on its own line. Service tab and tag: "Automate with AI". The quote says 2027.
- Services: the three platforms have smooth "G2" corners; the nine icons are raised 3D blocks; the beam of light
  became a light core with a soft pulse through all three platforms.
- Testimonials: Grain-Graze added first, Alxal last; a row that scrolls sideways with a gold scroll bar and a slow drift.
- Contact: 07064397303 | 09038770939, each its own link; the response line on one line at any width.
- Light mode: the gold particles below the hero are stronger and deeper.
- Client logos and the frameworks band slide for everyone; gently where less motion is asked for.

### Fixed
- The gold mark's bottom point was cut off, also in the browser tab and iPhone icons.
- A tap on the client logos froze them on phones. Shadows under partner and testimonial cards were cut off.

## 2.2.0 — 2026-12-24 · Phone view and clean-up (branch `main-copy`)

### New
- Phones: the bottom bar holds the menu, the section you are in and "Book a demo"; the top bar keeps the
  logo and the light/dark switch.
- Testimonials are a row to swipe on phones, like the partners.
- The hero's gold particles run behind the whole page. Below the hero they are fewer, slower and at 37.5% of
  the strength, and half that behind the services animation.
- Phone number and email in the contact section and footer open the dialler and the mail app.
- The page's words are in the HTML before any script runs, for faster opening and for search engines.
- Tests for all of this: words in the HTML, image weight, text size, tap size, nothing past the edge.

### Changed
- Services takes about five screens of scrolling on phones (was seven). Laptops as before.
- Wording, from the owner's comments: "We fix", "We help you: SELL MORE / RUN LEANER / STAY IN CONTROL",
  and "Why Laive AI" in the menus.
- Hero: the headline comes first, at 80% of its size, with "We are an AI-Native IT Advisory & Implementation
  Firm" under it, as wide as the headline.
- "Built for Leaders: Powered by AI, Driven by Data" in the footer and on the opening screen (`PROMISE` in
  `src/content/site.js`). The footer year is 2027.
- Client logos: Grain-Graze Agricultural & Consultancy takes the place of AeroFocus.
- Phones: tighter spacing, one line per promise in the headline, the copper mark above the words
  instead of behind them, no text under 12px, every button and link at least 44px tall.
- Images are WebP at the size they are shown: 1.4 MB → 0.35 MB in the site, 1.28 MB → 0.15 MB for a phone.
- Phones run lighter effects: no blurred glass, still film grain, fewer hero strokes, and the services
  drawing rests while it is out of sight.
- Code: one style file per section in place of `site.css`; shared section heading, button, icon button and
  sliding band; the services animation split into a timeline, a stage and its scenes.

### Fixed
- "60%" and the rows beside it were cut off at the right edge on phones.
- The client logos kept sliding for visitors who ask for less motion.
- The hero and thesis jumped as a phone's address bar slid away.

### Removed
- Leftover design-tool labels, unused band and icon-button styles, and a Python cache file from the repo.

## 2.1.0 — 2026-12-24 · Light mode, services section, Growth as a Service (branch `main-copy`)

### New
- Light and dark mode. Dark is the default; a switch sits in the top bar, the menu and the
  footer, and the visitor's choice is remembered. The booking calendar follows it.
- "Services" section in place of "Our AI Products": a scroll sequence in which everyday
  workarounds (WhatsApp quotes, month-end in Excel, repeated records, paper approvals) drop
  into three results: Sell more, Run leaner, Stay in control. One AI service replaces the three
  product names. Its wording is a draft until the owner picks from the copy options.
- That section is animated throughout: headings arrive word by word, the four problems are small
  looping scenes (a phone chat, a month-end spreadsheet, a customer typed three times, an approval
  stuck on a desk), and the layers, icons and light keep moving. Lighter on phones. Devices that ask
  for less motion get a still version with a "Play the animation" button; the choice is remembered.
- AI and automation plays on the same three layers. A line of light drops through the stack, then the
  four problems come back out solved: the quote is sent and logged, the customer is typed once, month-end
  fills itself, the approval goes through. Three rows (Answers, Sorts, Processes) light up with them.
- Browser test checks the theme switch, that the choice is kept, and the page with reduced motion.

### Changed
- "Outcome as a Service" → "Growth as a Service" everywhere; the footer adds "It's 2027: Digital
  Transformation is no longer optional".
- Address: Unit F2, Akoya Residences by Haimbridge, Off Ahmed Gambo Saleh Crescent, Kado, Abuja
  (contact section and footer). The hero's coordinates now point to Abuja, not Kaduna.
- Menu: Products → Services. Old `#products` links still land on the section.

### Fixed
- The top bar's blurred background never showed, and pushed the logo to the right. It now
  covers the content that scrolls under it, and the logo sits at the left edge.

### Removed
- The products reel, its styles, and the names Laive Engage, Laive Assist, Laive Automation Suite.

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

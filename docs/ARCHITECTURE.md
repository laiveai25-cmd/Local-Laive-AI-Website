# Architecture

## In one paragraph
A page is one React component plus a line in `pages.config.mjs`. `build.mjs` writes the component out as HTML, so the
words are there before any script has run, puts the first screen's styles straight into that HTML, and bundles the
script, the one shared stylesheet and the fonts into `dist/_build/` under names that carry a hash of their content.
Vercel runs the build on every push and serves `dist/`.

```
pages.config.mjs ─► build.mjs ─► dist/
                       │          ├─ index.html           src/shell/document.html, filled in
src/pages/home.jsx ────┤          ├─ _build/home-HASH.js, chunk-HASH.js   React + this page's code
src/styles/ ───────────┤          ├─ _build/ServiceStage-HASH.js          the services drawing, fetched later
src/fonts/ ────────────┤          ├─ _build/site-HASH.css, *-HASH.woff2   shared by every page
public/ ───────────────┘          ├─ assets/…, og-image.png               as they are
                                  └─ sitemap.xml, robots.txt
```

## How a page loads (why it is fast, and how to keep it so)
1. **One trip:** the HTML holds the words, the buttons and `first-screen.css`. The browser can paint at once.
2. **Fonts** are asked for in the same breath. Until they land, a stand-in stretched to the same width is shown
   (`styles/fonts.css`), so nothing jumps.
3. **The full stylesheet** follows without holding anything up. It repeats the first-screen rules, so the order of rules
   in `index.css` is the one that counts. What it has not styled yet stays hidden (`--below`).
4. **The script** has low priority. Until it runs, the buttons are ordinary links.
5. **Once the page has settled** (`useSettled`): gold particles, then the services drawing.

`tests/visual/speed.py` measures this on fibre, 4G and slow 4G, and the page-weight test sets a budget per file.

## Layers
| Folder | Holds | Rule |
|---|---|---|
| `src/content/` | Words, contact details, lists of services/clients/partners | Plain data. No React. Edit copy here. |
| `src/lib/` | `settings.js` (motion switches), `scroll.js` (the one scroll loop, positions), `marquee.js` (sliding bands), `scroll-row.js` (drifting row of cards), `hooks.js`, `theme.js` (light/dark) | No markup. |
| `src/components/` | Brand building blocks: `Button`, `IconButton`, `Logo`, `SectionHead` (label, heading, lead), `ScrollRow`, `PhoneNumbers`, `RichText` (gold words), `Icon`, `Ticker`, `SwipeHint`, effects | Know nothing about a specific page. |
| `src/layout/` | The frame of every page: `PageShell` around `Nav` (+ `Menu`, `Dock`), `Footer`, `BookingModal`; `BookLink`, `SectionLink` | Reads `content/site.js`. |
| `src/home/` | The home page's sections | One section per file; `services/` is a folder (below). No wording in here. |
| `src/pages/` | One file per kind of page; exports `Page`: `<PageShell>` around its sections | Its title and description are in `pages.config.mjs`. |
| `src/shell/` | `document.html`, the HTML around every page | The build fills in the `<!-- build:… -->` marks. |
| `src/styles/` | `tokens/` → shared files (`base`, `glass`, `button`, `sections`, `swipe-row`, `scroll-row`, `effects`) → one file per section → `motion-off`, `theme-light` | Imported once, in order, by `index.css`. Values that never change go in a class, not in `style={…}`. |

## Shared behaviour (use these, don't re-invent them)
- **Scroll effects:** `useScrollFrame((y, velocity, rawY) => …)` — one smoothed
  `requestAnimationFrame` loop for the whole site. `useMeasure(ref)` keeps an element's
  position, measured again whenever the page changes height.
- **Reveal on scroll:** wrap content in `<FadeIn delay={0.08}>`.
- **"Seen yet?":** `useInView(threshold)`; **count-up numbers:** `useCountUp`.
- **Overlays:** `useOverlay(open, onClose)` returns a ref for the overlay and does the rest: Escape closes it, the page
  behind neither scrolls nor takes the keyboard, and focus goes in and comes back. Overlays sit directly in `PageShell`.
- **Booking:** `<BookButton>` or `{...useBookLink()}` on a link. Never a plain button: see "How a page loads".
- **Links to home sections:** `<SectionLink to="#why">` becomes `/#why` on other pages by itself.
- **Section readout:** give a section `data-hud="NAME"` and the side HUD and mobile dock pick it up.
- **Phones and tablets (up to 940px):** the top bar holds the logo and the light/dark switch, the bottom
  bar (`Dock`) the menu, the section name and the one booking button. Each style file keeps its phone
  rules at the end. A grid with the class `swipe-row` becomes a row to swipe. `onPhone()` is for effects
  that should run lighter there.
- **Gold particles:** `components/ParticleField.jsx` is one canvas fixed behind the whole page (`z-index: -1`
  inside the page wrapper), so a section that needs them hidden gets its own background. How strong, many and
  fast they are below the hero is `SETTINGS.field` in `src/lib/settings.js`.
- **Sliding bands:** `useMarquee({ speed })`; it stops when out of sight, and slides gently where less motion is asked for.
- **Light/dark:** never write a fixed colour in a component. Use the theme variables (`--text`, `--page`,
  `rgba(var(--tint),0.1)` for a faint overlay, `--accent-text` for small gold text). Light values live
  in `styles/theme-light.css`; `useTheme()` is for code that draws, such as the hero canvas.
- **Services (`src/home/services/`):**
  - `stage-map.js`: the timeline (`T`, `JOBS`) and where everything stands. Change timing and positions here.
  - `Services.jsx`: the pinned section and its copy. One version for every screen and device.
  - `ServiceStage.jsx`: draws the picture for a moment on the timeline, without re-rendering.
  - `PlateParts.jsx`, `plate-shape.js`: the platforms with their smooth corners, the raised icon blocks and the light core.
  - `LooseScenes.jsx`, `AiScenes.jsx`: the small looping scenes, built from `scene-parts.jsx`. An AI card
    gets the class `run` when it rises, which starts its loop.
  - How much scrolling it takes: `--svc-pace` in `styles/services.css` (12 screens on laptops, 8 on phones).
  - `chapter-steps.js`: fingers. A hard flick plays to the next of `STOPS` (`stage-map.js`: where, and how long it takes), a
    gentle swipe glides. `HARD` is the speed that separates the two. Checked by `tests/visual/touch.py`.
- **Motion:** everything plays by itself (CLAUDE.md, rule 7). `MOTION` (0 = off) and `prefersReducedMotion()` from
  `lib/settings.js`; CSS uses `var(--mo)`. The calmer versions are in `styles/motion-off.css`.

## Adding a page
1. Create `src/pages/about.jsx`. Put its sections in `src/about/` and its words in `src/content/about.js`.
   ```jsx
   import { PageShell } from '../layout/PageShell.jsx';
   export const Page = () => <PageShell>…sections…</PageShell>;
   ```
2. Add it to `pages.config.mjs`: `{ url: '/about/', page: 'src/pages/about.jsx', title: '…', description: '…' }`.
   That gives it a title, canonical address, social tags and a place in the sitemap. The menu leads back to the home page's
   sections by itself.
3. To put it in the menu, add it to `NAV_LINKS` in `src/content/site.js`.
4. If its first screen needs a style file of its own, add that file to `first-screen.css`.
5. `npm test`, push to `main-copy`, check the Vercel preview.

## Adding case studies, or a blog
Many pages, one design: one page file, one content file, one entry per item.
1. `src/content/case-studies.js` holds the list: `{ slug, client, title, summary, … }`.
2. `src/pages/case-study.jsx` draws one: `export const Page = ({ slug }) => …` looks its item up in the list.
   `src/pages/case-studies.jsx` draws the overview.
3. In `pages.config.mjs`, spread them in:
   ```js
   ...CASE_STUDIES.map((c) => ({
     url: `/case-studies/${c.slug}/`, page: 'src/pages/case-study.jsx',
     title: c.title, description: c.summary, props: { slug: c.slug },
   })),
   ```
   `props` reach the page both at build time and in the browser. All items share one script.
4. Articles work the same way. If they get long, keep each in its own `.md` file and read them in `pages.config.mjs`.

`tests/fixtures/` holds a small working example, and `npm test` builds it every time, so this recipe stays true.
Layouts for case studies and articles are not designed yet: ask the owner first.

## Hosting (vercel.json)
- Build `npm run build`, output `dist/`, framework "Other". Project Root Directory: empty.
- Redirects: `/index.html` and every old `/ui_kits/…` address → `/` (permanent).
- Caching: `/_build/*` cached for a year (file names change when content changes);
  `/assets/*` for a week.
- Security headers on every response: nosniff, referrer policy, same-origin framing,
  camera/microphone/location off, no plug-ins.

## Tests
- `npm test` → `tests/run_all.sh` → `node --test tests/unit/*.test.mjs`
  - `content.test.mjs`: nav links hit real sections; every icon and image used exists and nothing unused ships; wording is in
    `src/content`; the year is set once; phone numbers shown and dialled agree.
  - `build.test.mjs`: builds to a temp folder and checks the tags, the words in the HTML, that nothing holds up the first
    screen, structured data, adding pages (`tests/fixtures/`), the sitemap and the weight budgets.
- `VISUAL=1 npm test` also runs, in Chrome (Python Playwright), about 12 minutes:
  - `smoke.py`: errors, theme switch, animation, menu and booking window by keyboard, no-script view, less motion, phone sizes.
  - `speed.py`: headline and buttons within 2 seconds on fibre, 4G and slow 4G.
  - `compare.sh`: builds `origin/main-copy` and your copy, photographs both (phone + laptop, every screen and section) and lists
    any pixel that changed. `SIZES=laptop` and `THEME=light` narrow `capture.py` to one size or switch it to light mode.
- Always test with the brand fonts. They are in the repo, so the browser tests do. A stand-in font breaks lines elsewhere.

## Going live, and going back
Push to `main-copy` → check Vercel's preview → the owner merges into `main` → live in about two minutes. Then open laiveai.com on
a phone and check the headline, one booking and the light/dark switch. If something is wrong: Vercel → Deployments → the previous
one → **⋯ → Instant Rollback**. The site is back in seconds; fix it on `main-copy` in peace.
While rolled back, new pushes do not go live by themselves: once the fix is deployed, choose **⋯ → Promote** on it.

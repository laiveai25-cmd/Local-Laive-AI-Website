# Architecture

## In one paragraph
Each page is a plain HTML file plus one React component. `build.mjs` writes the component
out as HTML, so the words are there before any script has run, then bundles the
entry (and every CSS file it imports) with esbuild into a single minified,
content-hashed `.js` and `.css` in `dist/_build/`, links them into the page's HTML,
copies `public/` across, and writes `sitemap.xml` and `robots.txt`. Vercel runs the
build on every push and serves `dist/`.

```
pages.config.mjs ─► build.mjs ─► dist/
                       │          ├─ index.html          (src/pages/home/index.html + links)
src/pages/home/ ───────┤          ├─ _build/home-HASH.js (React + all site code)
  index.html           │          ├─ _build/home-HASH.css(tokens + site styles)
  Page.jsx ─► HomePage │          ├─ assets/…, og-image.png  (from public/)
  main.jsx (hydrates)  │          │
public/ ───────────────┘          └─ sitemap.xml, robots.txt
```

## Layers
| Folder | Holds | Rule |
|---|---|---|
| `src/content/` | Words, contact details, lists of services/clients/partners | Plain data. No React. Edit copy here. |
| `src/lib/` | `settings.js` (motion switches), `scroll.js` (the one scroll loop), `marquee.js` (sliding bands), `hooks.js`, `theme.js` (light/dark) | No markup. |
| `src/components/` | Brand building blocks: `Button`, `IconButton`, `Logo`, `SectionHead` (label, heading, lead), `Icon`, `Ticker`, `SwipeHint`, effects | Know nothing about a specific page. |
| `src/layout/` | Site chrome used on every page: `Nav` (+ `Menu`, `Dock`), `Footer`, `BookingModal` | Reads `content/site.js`. |
| `src/home/` | Home-page sections, assembled in `HomePage.jsx` | One section per file; `services/` is a folder (below). |
| `src/pages/<name>/` | `index.html` (head, SEO tags) + `Page.jsx` (the page) + `main.jsx` (takes over in the browser) | One folder per page. |
| `src/styles/` | `tokens/` → shared files (`base`, `glass`, `button`, `sections`, `swipe-row`, `effects`) → one file per section → `motion-off`, `theme-light` | Imported once, in order, by `index.css`. Values that never change go in a class, not in `style={…}`. |

## Shared behaviour (use these, don't re-invent them)
- **Scroll effects:** `useScrollFrame((y, velocity, rawY) => …)` — one smoothed
  `requestAnimationFrame` loop for the whole site. `useMeasure(ref)` caches an element's position.
- **Reveal on scroll:** wrap content in `<FadeIn delay={0.08}>`.
- **"Seen yet?":** `useInView(threshold)`; **count-up numbers:** `useCountUp`.
- **Overlays:** `useOverlay(open, onClose)` gives Escape-to-close and locks page scroll.
- **Section readout:** give a section `data-hud="NAME"` and the side HUD and mobile dock pick it up.
- **Phones and tablets (up to 940px):** the top bar holds the logo and the light/dark switch, the bottom
  bar (`Dock`) the menu, the section name and the one booking button. Each style file keeps its phone
  rules at the end. A grid with the class `swipe-row` becomes a row to swipe. `onPhone()` is for effects
  that should run lighter there.
- **Gold particles:** `components/ParticleField.jsx` is one canvas fixed behind the whole page (`z-index: -1`
  inside the page wrapper), so a section that needs them hidden gets its own background. How strong, many and
  fast they are below the hero is `SETTINGS.field` in `src/lib/settings.js`.
- **Sliding bands:** `useMarquee({ speed })`; it stops when out of sight and for less motion.
- **Light/dark:** never write a fixed colour in a component. Use the theme variables (`--text`, `--page`,
  `rgba(var(--tint),0.1)` for a faint overlay, `--accent-text` for small gold text). Light values live
  in `styles/theme-light.css`; `useTheme()` is for code that draws, such as the hero canvas.
- **Services (`src/home/services/`):**
  - `stage-map.js`: the timeline (`T`, `JOBS`) and where everything stands. Change timing and positions here.
  - `Services.jsx`: the pinned section and its copy, and the still version.
  - `ServiceStage.jsx`: draws the picture for a moment on the timeline, without re-rendering.
  - `LooseScenes.jsx`, `AiScenes.jsx`: the small looping scenes, built from `scene-parts.jsx`. An AI card
    gets the class `run` when it rises, which starts its loop.
  - How much scrolling it takes: `--svc-pace` in `styles/services.css` (7 screens on laptops, 5 on phones).
- **Motion:** `MOTION` (0 = off) and `motionStill()` from `lib/settings.js`; CSS uses
  `var(--mo)` and `[data-motion="off"]`, plus `prefers-reduced-motion`.

## Adding a page (e.g. /services/automation)
1. Create `src/pages/automation/index.html` — copy the home one, change `<title>`,
   description, canonical (`https://laiveai.com/services/automation`) and og tags.
   Keep the `<!-- build:css -->`, `<!-- build:js -->` and `<!-- build:page -->` markers.
2. Create `src/pages/automation/Page.jsx`:
   ```jsx
   import '../../styles/index.css';
   export { AutomationPage as Page } from '../../automation/AutomationPage.jsx';
   ```
   and copy `src/pages/home/main.jsx` next to it as it is.
3. Build the page from `src/layout` (Nav, Footer, BookingModal) and `src/components`.
   Put its sections in `src/automation/` and its words in `src/content/automation.js`.
4. Add one line to `pages.config.mjs`:
   `{ name: 'automation', url: '/services/automation/', dir: 'src/pages/automation' }`
5. Nav links are on-page anchors (`#services`). Once there are other pages, change them
   in `src/content/site.js` to `/#services` so they work from every page.
6. `npm test`, push to `main-copy`, check the Vercel preview. The sitemap updates itself.

## Adding a blog
Same pattern: one `src/pages/blog/` index page plus one folder per article (or a
small loader that turns `content/blog/*.md` into pages in `build.mjs`). Each article
must get its own `<title>`, description, canonical URL and og tags, and an entry in
`pages.config.mjs` so it lands in the sitemap. Decide the approach before the first
article; see `docs/DECISIONS.md`.

## Hosting (vercel.json)
- Build `npm run build`, output `dist/`, framework "Other". Project Root Directory: empty.
- Redirects: `/index.html` and every old `/ui_kits/…` address → `/` (permanent).
- Caching: `/_build/*` cached for a year (file names change when content changes);
  `/assets/*` for a week.
- Security headers on every response: nosniff, referrer policy, same-origin framing,
  camera/microphone/location off.

## Tests
- `npm test` → `tests/run_all.sh` → `node --test tests/unit/*.test.mjs`
  - `content.test.mjs`: nav links hit real sections; every icon/image used exists; nothing unused is shipped; keys unique.
  - `build.test.mjs`: builds to a temp folder and checks tags, that the words are in the HTML, references, sitemap, budgets, and that no old export code ships.
- `python3 tests/visual/smoke.py dist` (Python Playwright + Chrome): opens the built page on a laptop and three
  phone sizes. Fails on console errors, a broken theme switch or animation, text under 12px, taps under 44px,
  anything past the edge, or more than one menu or booking button in the phone bars.
- `VISUAL=1 npm test` also runs `tests/visual/compare.sh` (Python Playwright + Chrome):
  builds `origin/main-copy` and your working copy, screenshots both
  (phone + laptop, every screen and every section) and lists any pixel that changed.
  `SIZES=laptop` and `THEME=light` narrow `capture.py` to one size or switch it to light mode.

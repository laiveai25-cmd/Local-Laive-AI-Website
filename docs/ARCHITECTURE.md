# Architecture

## In one paragraph
Each page is a plain HTML file plus one React entry script. `build.mjs` bundles the
entry (and every CSS file it imports) with esbuild into a single minified,
content-hashed `.js` and `.css` in `dist/_build/`, links them into the page's HTML,
copies `public/` across, and writes `sitemap.xml` and `robots.txt`. Vercel runs the
build on every push and serves `dist/`.

```
pages.config.mjs ─► build.mjs ─► dist/
                       │          ├─ index.html          (src/pages/home/index.html + links)
src/pages/home/ ───────┤          ├─ _build/home-HASH.js (React + all site code)
  index.html           │          ├─ _build/home-HASH.css(tokens + site styles)
  main.jsx ─► HomePage │          ├─ assets/…, og-image.png  (from public/)
public/ ───────────────┘          └─ sitemap.xml, robots.txt
```

## Layers
| Folder | Holds | Rule |
|---|---|---|
| `src/content/` | Words, contact details, lists of products/clients/partners | Plain data. No React. Edit copy here. |
| `src/lib/` | `settings.js` (motion switches), `scroll.js` (the one scroll loop), `hooks.js` | No markup. |
| `src/components/` | Brand building blocks: `Button`, `Logo`, `SectionLabel`, `Icon`, `Ticker`, effects | Know nothing about a specific page. |
| `src/layout/` | Site chrome used on every page: `Nav` (+ `Menu`, `Dock`), `Footer`, `BookingModal` | Reads `content/site.js`. |
| `src/home/` | Home-page sections, assembled in `HomePage.jsx` | One section per file. |
| `src/pages/<name>/` | `index.html` (head, SEO tags) + `main.jsx` (mounts the page) | One folder per page. |
| `src/styles/` | `tokens/` (brand colours, type, spacing, effects, utilities) → `site.css` | Imported once, in order, by `index.css`. |

## Shared behaviour (use these, don't re-invent them)
- **Scroll effects:** `useScrollFrame((y, velocity, rawY) => …)` — one smoothed
  `requestAnimationFrame` loop for the whole site. `useMeasure(ref)` caches an element's position.
- **Reveal on scroll:** wrap content in `<FadeIn delay={0.08}>`.
- **"Seen yet?":** `useInView(threshold)`; **count-up numbers:** `useCountUp`.
- **Overlays:** `useOverlay(open, onClose)` gives Escape-to-close and locks page scroll.
- **Section readout:** give a section `data-hud="NAME"` and the side HUD and mobile dock pick it up.
- **Motion:** `MOTION` (0 = off) and `motionStill()` from `lib/settings.js`; CSS uses
  `var(--mo)` and `[data-motion="off"]`, plus `prefers-reduced-motion`.

## Adding a page (e.g. /services/automation)
1. Create `src/pages/automation/index.html` — copy the home one, change `<title>`,
   description, canonical (`https://laiveai.com/services/automation`) and og tags.
   Keep the `<!-- build:css -->` and `<!-- build:js -->` markers.
2. Create `src/pages/automation/main.jsx`:
   ```jsx
   import { createRoot } from 'react-dom/client';
   import '../../styles/index.css';
   import { AutomationPage } from '../../automation/AutomationPage.jsx';
   createRoot(document.getElementById('root')).render(<AutomationPage />);
   ```
3. Build the page from `src/layout` (Nav, Footer, BookingModal) and `src/components`.
   Put its sections in `src/automation/` and its words in `src/content/automation.js`.
4. Add one line to `pages.config.mjs`:
   `{ name: 'automation', url: '/services/automation/', dir: 'src/pages/automation' }`
5. Nav links are on-page anchors (`#products`). Once there are other pages, change them
   in `src/content/site.js` to `/#products` so they work from every page.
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
  - `build.test.mjs`: builds to a temp folder and checks tags, references, sitemap, budgets, and that no old export code ships.
- `VISUAL=1 npm test` also runs `tests/visual/compare.sh` (Python Playwright + Chrome):
  builds `origin/main-copy` and your working copy, screenshots both
  (phone + laptop, every screen and every section) and lists any pixel that changed.

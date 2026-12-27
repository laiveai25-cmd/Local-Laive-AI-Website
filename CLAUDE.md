# laiveai.com — notes for Claude (read this first)

Laive AI's company website: a single cinematic home page (React, no framework),
built by esbuild and hosted on Vercel. Owner: Hassan (Laive AI). Not technical:
explain steps click by click, and change the live site only through GitHub.

## Where it lives
- Repo: `laiveai25-cmd/Local-Laive-AI-Website`. **Work on `main-copy` only.** `main` is
  production (laiveai.com); the owner merges into it himself after checking a preview.
- Vercel project `local-laive-ai-website` (team LAIVE AI). Every push to a branch
  gets a preview URL; `main` deploys to laiveai.com. Root Directory must stay **empty**.
- Build: `npm run build` → `dist/` (Vercel does this; settings are in `vercel.json`).

## Hard rules
1. Never commit to `main`. Commit to `main-copy`, then the owner merges.
2. Don't change how the site looks unless asked. Prove it with the visual
   comparison (`VISUAL=1 npm test`) and name every intended difference.
3. Wording and contact details live in `src/content/`, not in components.
4. Phones are half the job. Check 390, 360 and a phone on its side; `smoke.py` fails on text under
   12px, taps under 44px and anything past the edge. Keep heavy effects (blur, grain) off phones.
5. The page is written to HTML at build time, then brought to life: never read `window`, the date or a
   random number while rendering, only in effects or handlers (use `useMedia` for screen size).
6. Every animation must respect `prefers-reduced-motion` and `SETTINGS.motion`.
7. Scroll effects subscribe to the one shared loop (`useScrollFrame`); never add
   your own scroll listener.
8. Images go in `public/assets/…` as WebP at about 3× the size they are shown. Delete any you stop using
   (a test fails on unused images, icons or broken references).
9. No new libraries without asking. React + esbuild are the only dependencies.
10. Keep the brand: dark ink, one gold focal point per view, hexagon motif, Michroma /
   Sora / Space Mono, no hype words (see the Laive AI Design Language document).
11. Adding a page: follow `docs/ARCHITECTURE.md` → "Adding a page"; it updates the sitemap.
12. Run `npm test` and `python3 tests/visual/smoke.py dist` before every push.

## Where things are
| What | Where |
|---|---|
| Page list (+ sitemap) | `pages.config.mjs` |
| Page HTML head (title, SEO, social tags) | `src/pages/<page>/index.html` |
| Page sections (home) | `src/home/*.jsx`, assembled in `src/home/HomePage.jsx` |
| Services animation: when and where | `src/home/services/stage-map.js` (the rest of the folder draws it) |
| Nav, menu, bottom bar on phones, footer, booking modal | `src/layout/` |
| Reusable pieces (Button, SectionHead, Logo, Icon, effects, Ticker) | `src/components/` |
| Text, contact, booking link, client/partner lists | `src/content/site.js`, `src/content/home.js` |
| Motion / glass / cursor switches | `src/lib/settings.js` |
| Scroll loop and hooks | `src/lib/scroll.js`, `src/lib/hooks.js`, `src/lib/marquee.js` |
| Styles, one file per section | `src/styles/` (order in `index.css`; phone rules at the end of each) |
| Images, og-image.png | `public/` |
| Redirects, cache + security headers | `vercel.json` |
| Tests | `tests/` (`npm test`; `VISUAL=1 npm test` adds screenshots) |

## Open items (24 Dec 2026)
- Not yet on GitHub or live: versions 2.1.0 and 2.2.0 wait for the owner's go on the preview.
- Services wording is a draft until the owner picks from the copy options document. The same pick
  decides the "It's 2026…" quote and the other AI-only lines.
- The site offers a 30-minute demo, some brand files a 20-minute session. Owner to choose one.
- The analytics snippet uses Vercel's older script URL; check it still reports.

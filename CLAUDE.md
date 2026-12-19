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
4. Every animation must respect `prefers-reduced-motion` and `SETTINGS.motion`.
5. Scroll effects subscribe to the one shared loop (`useScrollFrame`); never add
   your own scroll listener.
6. Images go in `public/assets/…` and are referenced as `/assets/…`. Delete any you stop using
   (a test fails on unused images, icons or broken references).
7. No new libraries without asking. React + esbuild are the only dependencies.
8. Keep the brand: dark ink, one gold focal point per view, hexagon motif, Michroma /
   Sora / Space Mono, no hype words (see the Laive AI Design Language document).
9. Adding a page: follow `docs/ARCHITECTURE.md` → "Adding a page"; it updates the sitemap.
10. Run `npm test` before every push.

## Where things are
| What | Where |
|---|---|
| Page list (+ sitemap) | `pages.config.mjs` |
| Page HTML head (title, SEO, social tags) | `src/pages/<page>/index.html` |
| Page sections (home) | `src/home/*.jsx`, assembled in `src/home/HomePage.jsx` |
| Nav, menu, mobile dock, footer, booking modal | `src/layout/` |
| Reusable pieces (Button, Logo, Icon, effects, Ticker) | `src/components/` |
| Text, contact, booking link, client/partner lists | `src/content/site.js`, `src/content/home.js` |
| Motion / glass / cursor switches | `src/lib/settings.js` |
| Scroll loop and hooks | `src/lib/scroll.js`, `src/lib/hooks.js` |
| Styles (tokens → site) | `src/styles/index.css` |
| Images, og-image.png | `public/` |
| Redirects, cache + security headers | `vercel.json` |
| Tests | `tests/` (`npm test`; `VISUAL=1 npm test` adds screenshots) |

## Open items (Dec 2026)
- Contact details disagree across the site and company records (phone, email, Abuja vs
  Kaduna address, hero coordinates point to Kaduna). Owner to confirm the right ones.
- The page is built in the browser, so search engines see an empty page until
  JavaScript runs. Next structural step: pre-render HTML at build time.
- `mark-3d-hero.png` (543 KB) and client logos could be served as WebP to save ~0.6 MB.
- The analytics snippet uses Vercel's older script URL; check it still reports.

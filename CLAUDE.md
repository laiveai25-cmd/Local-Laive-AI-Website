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
3. Wording and contact details live in `src/content/`, not in components (a test checks). In titles,
   *stars* mean gold. The year the site speaks from is `YEAR` in `site.js`, once.
4. **Fast first:** headline and buttons within 2 seconds on a slow 4G phone (`tests/visual/speed.py` fails
   otherwise). So: nothing may cover or delay the first screen, no fonts or scripts from other companies'
   servers in the page head, and anything heavy further down loads after the page has settled (`useSettled`).
5. Phones are half the job. Check 390, 360 and a phone on its side; `smoke.py` fails on text under
   12px, taps under 44px and anything past the edge. Keep heavy effects (blur, grain) off phones.
6. The page is written to HTML at build time, then brought to life: never read `window`, the date or a
   random number while rendering, only in effects or handlers.
7. **Every animation plays by itself as you scroll, on every device. Never put one behind a button, and never
   freeze one** (the owner's rule; `smoke.py` checks it). Devices that ask for less motion (`prefers-reduced-motion`,
   the owner's own is one) get a calmer version: things fade in place and drift at about half speed
   (`styles/motion-off.css`). `SETTINGS.motion = false` still turns everything off, for everyone.
8. Scroll effects subscribe to the one shared loop (`useScrollFrame`); never add
   your own scroll listener.
9. Images go in `public/assets/…` as WebP at about 3× the size they are shown. Delete any you stop using
   (a test fails on unused images, icons or broken references).
10. No new libraries without asking. React + esbuild are the only dependencies.
11. Keep the brand: dark ink, one gold focal point per view, hexagon motif, Michroma /
   Sora / Space Mono, no hype words (see the Laive AI Design Language document).
12. Adding a page, case study or article: `docs/ARCHITECTURE.md` → "Adding a page".
13. Every "Book a demo" is a `BookButton` or uses `useBookLink()`, so it works before the script has loaded.
14. Run `npm test` before every push, and `VISUAL=1 npm test` when anything on screen changed.

## Where things are
| What | Where |
|---|---|
| Page list, with each page's title, description and social text (+ sitemap) | `pages.config.mjs` |
| The HTML around every page | `src/shell/document.html` |
| Home page: sections in order | `src/pages/home.jsx`; the sections are in `src/home/` |
| Services animation: when and where | `src/home/services/stage-map.js` (the rest of the folder draws it) |
| Services on phones: hard flick = one chapter, gentle swipe = glide | `src/home/services/chapter-steps.js`, `STOPS` in `stage-map.js` |
| Platforms, icon blocks, light core | `src/home/services/plate-shape.js` (outlines), `PlateParts.jsx` (colours, parts) |
| The frame of every page: nav, menu, bottom bar, footer, booking | `src/layout/` (`PageShell.jsx` puts it together) |
| Fonts | `src/fonts/`, `src/styles/fonts.css` |
| What the first screen needs before anything else loads | `src/styles/first-screen.css` |
| Reusable pieces (Button, SectionHead, ScrollRow, PhoneNumbers, Logo, Icon, effects, Ticker) | `src/components/` |
| Text, contact, booking link, client/partner lists | `src/content/site.js`, `src/content/home.js` |
| Motion / glass / cursor switches | `src/lib/settings.js` |
| Scroll loop and hooks | `src/lib/scroll.js`, `hooks.js`, `marquee.js` (sliding bands), `scroll-row.js` (testimonials) |
| Styles, one file per section | `src/styles/` (order in `index.css`; phone rules at the end of each) |
| Images, og-image.png | `public/` |
| Redirects, cache + security headers | `vercel.json` |
| Tests | `tests/` (`npm test`; `VISUAL=1 npm test` adds behaviour, speed and screenshots) |

## Open items (30 Dec 2026)
- Version 3.2.0 is live. 3.2.1 (larger chapter tags) is on `main-copy`, waiting for the owner to merge.
- Services wording is a draft until the owner picks from the copy options document.
- The site offers a 30-minute demo, Cal.com books 60 minutes, some brand files say 20. Owner to choose one.
- For the owner to decide: small grey text on dark is 4.1-4.4:1 (4.5 is the guideline; `--ink-400`); the Google
  description still says "IT advisory and implementation firm" while the hero adds "Software"; the Eric Schmidt
  line is a paraphrase shown in quote marks; there is no privacy notice, and booking collects names and emails.
- `graingraze.org` (testimonial link) opens the farm app's staff sign-in page. Owner to decide whether to keep the link.

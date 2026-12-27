# laiveai.com

The Laive AI company website. Hosted on Vercel; every push to GitHub is built and deployed automatically.

## How changes go live
1. Changes are made on the **`main-copy`** branch.
2. Vercel builds a **preview** of `main-copy` (link on the commit in GitHub, or in Vercel → Deployments).
3. Check the preview. If it's right, open a pull request from `main-copy` into `main` and click **Merge**.
4. Vercel publishes `main` to laiveai.com within about two minutes.

## Common edits
| To change… | Edit |
|---|---|
| Wording, contact details, client/partner lists, testimonials | `src/content/home.js`, `src/content/site.js` |
| Page title, description, social preview text | `pages.config.mjs` |
| Client or partner logos | `public/assets/clients/`, `public/assets/partners/` (and the list in `src/content/home.js`) |
| The year in "It's 2027…" | `YEAR` in `src/content/site.js` |
| Motion, particles, cursor, glass | `src/lib/settings.js` |

## For developers
```bash
npm install
npm run build        # → dist/
npm test             # unit + build checks
VISUAL=1 npm test    # + behaviour, loading speed and screenshots against main-copy (needs Python Playwright + Chrome)
```
Structure and how to add pages: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · Why things are the way they are: [docs/DECISIONS.md](docs/DECISIONS.md) · History: [CHANGELOG.md](CHANGELOG.md)

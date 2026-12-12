/* Builds the website into dist/ (Vercel runs this on every push: `npm run build`).
 *
 *  1. copies public/ as-is (images, og-image.png),
 *  2. bundles each page's JavaScript + CSS into one minified file with a content
 *     hash in its name (so browsers can cache it forever),
 *  3. writes each page's HTML with those files linked in,
 *  4. writes sitemap.xml and robots.txt from the PAGES list below.
 *
 *  Pages are listed in pages.config.mjs (see docs/ARCHITECTURE.md → "Adding a page").
 *
 *  Usage: node build.mjs [outDir]       (default outDir: dist)
 */
import * as esbuild from 'esbuild';
import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { PAGES, SITE_URL } from './pages.config.mjs';


const outDir = path.resolve(process.argv[2] || 'dist');
const BUILD_DIR = '_build';

async function build() {
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  await cp('public', outDir, { recursive: true });

  const result = await esbuild.build({
    entryPoints: Object.fromEntries(PAGES.map((p) => [p.name, `${p.dir}/main.jsx`])),
    outdir: path.join(outDir, BUILD_DIR),
    entryNames: '[name]-[hash]',
    chunkNames: 'chunk-[hash]',
    bundle: true,
    splitting: true,
    format: 'esm',
    minify: true,
    target: ['es2020', 'chrome90', 'firefox90', 'safari15'],
    jsx: 'automatic',
    // Keep rgba() colours as written: the 8-digit hex form rounds transparency
    // (0.06 -> 15/255) and shifts glass edges by a few pixels.
    supported: { 'hex-rgba': false },
    define: { 'process.env.NODE_ENV': '"production"' },
    legalComments: 'none',
    metafile: true,
    logLevel: 'warning',
  });

  const outputs = result.metafile.outputs;
  const publicPath = (file) => '/' + path.relative(outDir, path.resolve(file)).split(path.sep).join('/');

  for (const page of PAGES) {
    const entry = `${page.dir}/main.jsx`;
    const [jsFile, meta] = Object.entries(outputs).find(([, o]) => o.entryPoint === entry);
    let html = await readFile(`${page.dir}/index.html`, 'utf8');
    if (!html.includes('<!-- build:css -->') || !html.includes('<!-- build:js -->')) {
      throw new Error(`${page.dir}/index.html must contain <!-- build:css --> and <!-- build:js -->`);
    }
    html = html
      .replace('<!-- build:css -->', meta.cssBundle ? `<link rel="stylesheet" href="${publicPath(meta.cssBundle)}" />` : '')
      .replace('<!-- build:js -->', `<script type="module" src="${publicPath(jsFile)}"></script>`);
    const target = path.join(outDir, page.url, 'index.html');
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, html);
  }

  const today = new Date().toISOString().slice(0, 10);
  const urls = PAGES.map((p) => `  <url><loc>${SITE_URL}${p.url}</loc><lastmod>${today}</lastmod></url>`).join('\n');
  await writeFile(path.join(outDir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  await writeFile(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

  const sizes = await Promise.all(Object.keys(outputs).map(async (f) => [publicPath(f), (await stat(f)).size]));
  sizes.forEach(([f, s]) => console.log(`  ${f}  ${(s / 1024).toFixed(1)} KB`));
  console.log(`Built ${PAGES.length} page(s) into ${path.relative(process.cwd(), outDir) || '.'}/`);
}

build().catch((e) => { console.error(e); process.exit(1); });

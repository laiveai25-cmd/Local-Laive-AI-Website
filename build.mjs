/* Builds the website into dist/ (Vercel runs this on every push: `npm run build`).
 *
 *  1. copies public/ as it is (images, og-image.png),
 *  2. bundles the styles (one file, shared by every page), the fonts and each page's script into
 *     dist/_build/. File names carry a hash of what is in them, so browsers can keep them for good,
 *  3. writes each page's HTML: title and social tags, the styles of the first screen, and the page's
 *     words already in place, so visitors and search engines get them before any script has run,
 *  4. writes sitemap.xml and robots.txt.
 *
 *  Pages are listed in pages.config.mjs (docs/ARCHITECTURE.md → "Adding a page").
 *
 *  Usage: node build.mjs [outDir] [pages file]       (default: dist pages.config.mjs)
 */
import * as esbuild from 'esbuild';
import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CONTACT, TAGLINE } from './src/content/site.js';

const outDir = path.resolve(process.argv[2] || 'dist');
const { PAGES, SITE_URL } = await import(pathToFileURL(path.resolve(process.argv[3] || 'pages.config.mjs')));
const BUILD_DIR = '_build';
/** Fonts asked for straight away: the first screen is set in these two. */
const EARLY_FONTS = ['michroma', 'sora'];

const OPTIONS = {
  bundle: true,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
};
const FOR_BROWSERS = {
  ...OPTIONS,
  minify: true,
  target: ['es2020', 'chrome90', 'firefox90', 'safari15'],
  // Keep rgba() colours as written: the 8-digit hex form rounds transparency
  // (0.06 -> 15/255) and shifts glass edges by a few pixels.
  supported: { 'hex-rgba': false },
  legalComments: 'none',
  metafile: true,
  loader: { '.woff2': 'file' },
  outdir: path.join(outDir, BUILD_DIR),
  publicPath: `/${BUILD_DIR}/`,
  entryNames: '[name]-[hash]',
  assetNames: '[name]-[hash]',
  chunkNames: '[name]-[hash]',
};

const publicPath = (file) => '/' + path.relative(outDir, path.resolve(file)).split(path.sep).join('/');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** 'src/pages/home.jsx' → 'home'. Pages drawn by the same file share its script. */
const scriptName = (page) => path.basename(page.page, path.extname(page.page));

/** The script of a page file: takes over the ready-made HTML in the browser (hydration), with the
    same props the build used. */
const startScripts = {
  name: 'start-scripts',
  setup(build) {
    build.onResolve({ filter: /^start:/ }, (a) => ({ path: a.path.slice(6), namespace: 'start' }));
    build.onLoad({ filter: /.*/, namespace: 'start' }, (a) => ({
      loader: 'jsx',
      resolveDir: path.resolve('.'),
      contents: `import { hydrateRoot } from 'react-dom/client';
        import { Page } from './${a.path}';
        const root = document.getElementById('root');
        hydrateRoot(root, <Page {...JSON.parse(root.dataset.props || '{}')} />);`,
    }));
  },
};

/** One page file's HTML writer: the same components the browser runs. */
async function renderer(file) {
  const out = path.join(tmpdir(), `laive-${path.basename(file)}-${process.pid}.cjs`);
  await esbuild.build({
    ...OPTIONS,
    stdin: {
      contents: `import { renderToString } from 'react-dom/server'; import { Page } from './${file}'; export const render = (props) => renderToString(<Page {...props} />);`,
      resolveDir: '.', loader: 'jsx',
    },
    outfile: out, platform: 'node', format: 'cjs',
  });
  try { return createRequire(import.meta.url)(out).render; } finally { await rm(out, { force: true }); }
}

/** Title, description, address and social preview of a page. */
function metaTags({ url, title, description, share = description }) {
  const meta = (key, name, content) => `<meta ${key}="${name}" content="${escape(content)}" />`;
  const image = `${SITE_URL}/og-image.png`;
  return [
    `<title>${escape(title)}</title>`,
    meta('name', 'description', description),
    `<link rel="canonical" href="${SITE_URL}${url}" />`,
    ...Object.entries({
      title, description: share, type: 'website', url: SITE_URL + url, site_name: 'Laive AI',
      image, 'image:width': '1200', 'image:height': '630', 'image:alt': title,
    }).map(([k, v]) => meta('property', `og:${k}`, v)),
    ...Object.entries({ card: 'summary_large_image', title, description: share, image }).map(([k, v]) => meta('name', `twitter:${k}`, v)),
  ].join('\n');
}

/** Who we are, in the form Google reads (schema.org). Every fact comes from src/content/site.js. */
function companyData() {
  const [street, city] = CONTACT.addr.split(/, (?=[^,]+$)/);
  const data = {
    '@context': 'https://schema.org', '@type': 'Organization',
    name: 'Laive AI', url: `${SITE_URL}/`, logo: `${SITE_URL}/assets/brand/apple-touch-icon.png`, slogan: TAGLINE,
    email: CONTACT.mail, telephone: CONTACT.phones.map(([, dial]) => dial),
    address: { '@type': 'PostalAddress', streetAddress: street, addressLocality: city, addressCountry: 'NG' },
    sameAs: [CONTACT.instagram.url],
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

async function build() {
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  await cp('public', outDir, { recursive: true });

  /* styles and fonts */
  const styles = await esbuild.build({ ...FOR_BROWSERS, entryPoints: { site: 'src/styles/index.css' } });
  const styleFiles = Object.keys(styles.metafile.outputs);
  const siteCss = publicPath(styleFiles.find((f) => f.endsWith('.css')));
  const fonts = EARLY_FONTS.map((name) => publicPath(styleFiles.find((f) => path.basename(f).startsWith(`${name}-`))));
  const first = await esbuild.build({ ...FOR_BROWSERS, entryPoints: ['src/styles/first-screen.css'], write: false });
  const firstCss = first.outputFiles.find((f) => f.path.endsWith('.css')).text.trim();

  /* scripts */
  const files = [...new Set(PAGES.map((p) => p.page))];
  const scripts = await esbuild.build({
    ...FOR_BROWSERS, plugins: [startScripts], splitting: true, format: 'esm',
    entryPoints: Object.fromEntries(files.map((f) => [scriptName({ page: f }), `start:${f}`])),
  });
  const outputs = scripts.metafile.outputs;
  const shell = await readFile('src/shell/document.html', 'utf8');
  const renderers = Object.fromEntries(await Promise.all(files.map(async (f) => [f, await renderer(f)])));

  for (const page of PAGES) {
    const [jsFile, js] = Object.entries(outputs).find(([, o]) => o.entryPoint === `start:${page.page}`);
    const shared = js.imports.filter((i) => i.kind === 'import-statement').map((i) => publicPath(i.path));
    const fill = {
      meta: metaTags(page),
      head: [
        ...fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" href="${f}" crossorigin />`),
        `<style>${firstCss}</style>`,
        `<link rel="preload" as="style" href="${siteCss}" onload="this.onload=null;this.rel='stylesheet'" />`,
        `<noscript><link rel="stylesheet" href="${siteCss}" /></noscript>`,
        ...shared.map((f) => `<link rel="modulepreload" href="${f}" fetchpriority="low" />`),
        `<script type="module" src="${publicPath(jsFile)}" fetchpriority="low"></script>`,
        ...(page.url === '/' ? [companyData()] : []),
      ].join('\n'),
      page: renderers[page.page](page.props || {}),
    };
    let html = shell;
    for (const [part, code] of Object.entries(fill)) {
      if (!html.includes(`<!-- build:${part} -->`)) throw new Error(`src/shell/document.html must contain <!-- build:${part} -->`);
      html = html.replace(`<!-- build:${part} -->`, () => code);
    }
    if (page.props) html = html.replace('<div id="root">', () => `<div id="root" data-props="${escape(JSON.stringify(page.props))}">`);
    const target = path.join(outDir, page.url, 'index.html');
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, html);
  }

  const urls = PAGES.map((p) => `  <url><loc>${SITE_URL}${p.url}</loc></url>`).join('\n');
  await writeFile(path.join(outDir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  await writeFile(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

  for (const f of [...styleFiles, ...Object.keys(outputs)]) console.log(`  ${publicPath(f)}  ${((await stat(f)).size / 1024).toFixed(1)} KB`);
  console.log(`Built ${PAGES.length} page(s) into ${path.relative(process.cwd(), outDir) || '.'}/`);
}

build().catch((e) => { console.error(e); process.exit(1); });

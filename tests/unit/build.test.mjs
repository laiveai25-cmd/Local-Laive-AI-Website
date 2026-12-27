/* Builds the site into a temporary folder and checks what Vercel would publish.
   Run: node --test tests/unit/*.test.mjs   (needs `npm install` first) */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { PAGES, SITE_URL } from '../../pages.config.mjs';
import { AI_SERVICE, CLIENTS, PARTNERS, SERVICES, clientLogo, partnerLogo } from '../../src/content/home.js';

let out;
const file = (p) => path.join(out, p);
const text = (p) => readFileSync(file(p), 'utf8');

before(() => {
  out = mkdtempSync(path.join(tmpdir(), 'laive-build-'));
  execFileSync(process.execPath, ['build.mjs', out], { stdio: 'pipe' });
});
after(() => rmSync(out, { recursive: true, force: true }));

const pageFile = (url) => path.join(url, 'index.html');

test('every page is built with its stylesheet and script', () => {
  for (const p of PAGES) {
    const html = text(pageFile(p.url));
    const css = html.match(/<link rel="stylesheet" href="(\/_build\/[^"]+\.css)"/);
    const js = html.match(/<script type="module" src="(\/_build\/[^"]+\.js)"/);
    assert.ok(css && existsSync(file(css[1])), `${p.url}: stylesheet missing`);
    assert.ok(js && existsSync(file(js[1])), `${p.url}: script missing`);
    assert.ok(!html.includes('<!-- build:'), `${p.url}: build placeholders left in HTML`);
  }
});

test('home page has the SEO and social-preview tags', () => {
  const html = text('index.html');
  for (const needle of [
    '<title>Laive AI', 'name="description"', `<link rel="canonical" href="${SITE_URL}/"`,
    'property="og:title"', 'property="og:description"', `property="og:image" content="${SITE_URL}/og-image.png"`,
    'property="og:site_name"', 'name="twitter:card" content="summary_large_image"', '<html lang="en">',
  ]) assert.ok(html.includes(needle), `missing: ${needle}`);
});

test('the page text is in the HTML before any script runs', () => {
  const body = text('index.html').split('<div id="root">')[1];
  const words = body.replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');
  assert.equal((body.match(/<h1/g) || []).length, 1, 'exactly one main headline');
  for (const s of [...SERVICES, AI_SERVICE]) {
    assert.ok(words.includes(s.title), `missing: ${s.title}`);
    for (const [, name] of s.services) assert.ok(words.includes(name), `missing: ${name}`);
  }
  assert.ok(text('index.html').includes('<noscript>'), 'visitors without scripts see the text');
});

test('nothing from the old Claude Design export is published', () => {
  const js = PAGES.map((p) => text(pageFile(p.url))).join('');
  for (const banned of ['unpkg.com', 'text/babel', '_ds_bundle', 'brand-fallback', 'ui_kits', 'LaiveAIDesignSystem', '__edit_mode', 'TweaksPanel']) {
    assert.ok(!js.includes(banned), `found "${banned}" in the published HTML`);
  }
  const bundles = execFileSync('find', [file('_build'), '-type', 'f']).toString().trim().split('\n');
  for (const b of bundles) {
    const body = readFileSync(b, 'utf8');
    for (const banned of ['__edit_mode', 'LaiveAIDesignSystem', 'FS_IMG_FALLBACK', 'react.development']) {
      assert.ok(!body.includes(banned), `found "${banned}" in ${path.basename(b)}`);
    }
  }
});

test('every local image or file the site references is published', () => {
  const bundles = execFileSync('find', [out, '-type', 'f', '(', '-name', '*.html', '-o', '-name', '*.js', '-o', '-name', '*.css', ')']).toString().trim().split('\n');
  const refs = new Set();
  for (const b of bundles) {
    for (const m of readFileSync(b, 'utf8').matchAll(/["'(`\s](\/(?:assets|_build)\/[\w./-]+\.(?:png|jpg|svg|webp|css|js))/g)) refs.add(m[1]);
  }
  for (const r of [...CLIENTS.map(([s]) => clientLogo(s)), ...PARTNERS.map((p) => partnerLogo(p.slug))]) refs.add(r);
  assert.ok(refs.size > 5, 'expected to find asset references');
  for (const r of refs) assert.ok(existsSync(file(r)), `referenced but not published: ${r}`);
});

test('sitemap and robots.txt list every page', () => {
  const sitemap = text('sitemap.xml');
  for (const p of PAGES) assert.ok(sitemap.includes(`<loc>${SITE_URL}${p.url}</loc>`), `sitemap missing ${p.url}`);
  assert.ok(text('robots.txt').includes(`Sitemap: ${SITE_URL}/sitemap.xml`));
});

test('social preview image is 1200 × 630', () => {
  const png = readFileSync(file('og-image.png'));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

test('page weight stays small (budget)', () => {
  const sizeOf = (rx) => {
    const m = text('index.html').match(rx);
    return statSync(file(m[1])).size;
  };
  const js = sizeOf(/src="(\/_build\/[^"]+\.js)"/);
  const css = sizeOf(/href="(\/_build\/[^"]+\.css)"/);
  assert.ok(js < 300 * 1024, `JavaScript is ${(js / 1024).toFixed(0)} KB (budget 300 KB)`);
  assert.ok(css < 75 * 1024, `CSS is ${(css / 1024).toFixed(0)} KB (budget 75 KB)`);
  const html = Buffer.byteLength(text('index.html'));
  assert.ok(html < 100 * 1024, `HTML is ${(html / 1024).toFixed(0)} KB (budget 100 KB)`);
});

test('Vercel config builds into dist/ and redirects the old address', () => {
  const v = JSON.parse(readFileSync('vercel.json', 'utf8'));
  assert.equal(v.outputDirectory, 'dist');
  assert.equal(v.buildCommand, 'npm run build');
  assert.ok(v.redirects.some((r) => r.source === '/ui_kits/:path*' && r.destination === '/' && r.permanent));
  const all = v.headers.find((h) => h.source === '/(.*)').headers.map((h) => h.key);
  for (const k of ['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options']) assert.ok(all.includes(k), k);
});

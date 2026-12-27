/* Builds the site into a temporary folder and checks what Vercel would publish.
   Run: node --test tests/unit/*.test.mjs   (needs `npm install` first) */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { after, before, test } from 'node:test';
import { PAGES, SITE_URL } from '../../pages.config.mjs';
import { AI_SERVICE, CLIENTS, HERO, NUMBERS, PARTNERS, SERVICES, TESTIMONIALS, clientLogo, partnerLogo } from '../../src/content/home.js';
import { BOOKING, CONTACT } from '../../src/content/site.js';

let out;
const file = (p) => path.join(out, p);
const text = (p) => readFileSync(file(p), 'utf8');

before(() => {
  out = mkdtempSync(path.join(tmpdir(), 'laive-build-'));
  execFileSync(process.execPath, ['build.mjs', out], { stdio: 'pipe' });
});
after(() => rmSync(out, { recursive: true, force: true }));

const pageFile = (url) => path.join(url, 'index.html');
const KB = 1024;
/** Everything one page asks for at the start: its stylesheet, scripts and early fonts. */
const linked = (html) => ({
  css: html.match(/<link rel="preload" as="style" href="([^"]+)"/)?.[1],
  js: [...html.matchAll(/<(?:script type="module" src|link rel="modulepreload" href)="([^"]+)"/g)].map((m) => m[1]),
  fonts: [...html.matchAll(/<link rel="preload" as="font"[^>]* href="([^"]+)"/g)].map((m) => m[1]),
});

test('every page is built with its stylesheet, scripts and fonts', () => {
  for (const p of PAGES) {
    const html = text(pageFile(p.url)), { css, js, fonts } = linked(html);
    assert.ok(css && js.length && fonts.length === 2, `${p.url}: a stylesheet, script or font link is missing`);
    for (const f of [css, ...js, ...fonts]) assert.ok(existsSync(file(f)), `${p.url}: ${f} missing`);
    assert.ok(html.includes(`<noscript><link rel="stylesheet" href="${css}"`), `${p.url}: no stylesheet for visitors without scripts`);
    assert.ok(!html.includes('<!-- build:'), `${p.url}: build placeholders left in HTML`);
  }
});

test('the first screen waits for nothing: styles in the page, no other company\'s server', () => {
  const [head, body] = text('index.html').split('</head>');
  assert.match(head, /<style>[^<]*\.hero-h1/, 'first-screen styles are in the page');
  assert.ok(!/<link rel="stylesheet"/.test(head.replace(/<noscript>.*?<\/noscript>/gs, '')), 'no stylesheet holds up the first paint');
  assert.ok(!/(?:src|href)="https?:\/\/(?!laiveai\.com)/.test(head), 'nothing in the head comes from another server');
  const hero = body.slice(body.indexOf('class="hero-copy"'), body.indexOf('hero-chips'));
  for (const line of HERO.promises) assert.ok(hero.includes(line), `headline missing: ${line}`);
  assert.ok(hero.includes(`href="${BOOKING.url}"`), 'the booking button works before the script does');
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
  assert.ok(words.includes(`${NUMBERS.figure}%`), 'the headline figure is the real one, not the 0 it counts up from');
  for (const t of TESTIMONIALS) assert.ok(words.includes(t.name), `missing: ${t.name}`);
  for (const [shown, dial] of CONTACT.phones) assert.equal(body.split(`href="tel:${dial}">${shown}<`).length - 1, 2, `${shown}: once in the contact card, once in the footer`);
});

test('Google can read who we are (structured data)', () => {
  const data = JSON.parse(text('index.html').match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  assert.equal(data.name, 'Laive AI');
  assert.equal(data.address.addressLocality, 'Abuja');
  assert.deepEqual(data.telephone, CONTACT.phones.map(([, dial]) => dial));
  assert.ok(existsSync(file(new URL(data.logo).pathname)), 'logo file');
});

test('adding pages works: one page file can draw many, each with its own title, words and address', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'laive-pages-'));
  try {
    execFileSync(process.execPath, ['build.mjs', dir, 'tests/fixtures/pages.mjs'], { stdio: 'pipe' });
    const read = (p) => readFileSync(path.join(dir, p), 'utf8');
    const one = read('case-studies/one/index.html'), two = read('case-studies/two/index.html');
    assert.ok(one.includes('<title>First study</title>') && one.includes('<h1>First study</h1>'));
    assert.ok(two.includes('<title>Second study</title>') && two.includes(`<link rel="canonical" href="${SITE_URL}/case-studies/two/"`));
    assert.ok(one.includes('content="About &quot;one&quot; &amp; more"'), 'quotes in descriptions are safe');
    assert.ok(one.includes('data-props="{&quot;title&quot;:&quot;First study&quot;'), 'the browser gets the same details as the build');
    assert.deepEqual(linked(one).js, linked(two).js, 'pages drawn by the same file share its script');
    assert.ok(one.includes('href="/#services"') && !one.includes('href="#services"'), 'the menu leads back to the home page');
    assert.ok(read('sitemap.xml').includes(`${SITE_URL}/case-studies/one/`));
  } finally { rmSync(dir, { recursive: true, force: true }); }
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
    for (const m of readFileSync(b, 'utf8').matchAll(/["'(`\s](\/(?:assets|_build)\/[\w./-]+\.(?:png|jpg|svg|webp|css|js|woff2))/g)) refs.add(m[1]);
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

test('page weight stays small (budget, as sent to the browser)', () => {
  const html = text('index.html'), { css, js, fonts } = linked(html);
  const sent = (f) => gzipSync(readFileSync(file(f))).length / KB;
  const budget = {
    'the page itself': [gzipSync(html).length / KB, 21],
    'the stylesheet': [sent(css), 19],
    'the scripts it starts with': [js.reduce((sum, f) => sum + sent(f), 0), 88],
    'the two early fonts': [fonts.reduce((sum, f) => sum + statSync(file(f)).size / KB, 0), 40],
  };
  for (const [what, [kb, max]] of Object.entries(budget)) assert.ok(kb < max, `${what}: ${kb.toFixed(1)} KB (budget ${max} KB)`);
});

test('Vercel config builds into dist/ and redirects the old address', () => {
  const v = JSON.parse(readFileSync('vercel.json', 'utf8'));
  assert.equal(v.outputDirectory, 'dist');
  assert.equal(v.buildCommand, 'npm run build');
  assert.ok(v.redirects.some((r) => r.source === '/ui_kits/:path*' && r.destination === '/' && r.permanent));
  const all = v.headers.find((h) => h.source === '/(.*)').headers.map((h) => h.key);
  for (const k of ['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Content-Security-Policy']) assert.ok(all.includes(k), k);
});

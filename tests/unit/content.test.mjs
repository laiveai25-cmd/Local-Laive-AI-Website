/* Content integrity: every link, icon and image the copy refers to really exists.
   Run: node --test tests/unit/*.test.mjs */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { ICON_PATHS } from '../../src/components/icon-paths.js';
import { CLIENTS, PARTNERS, PRODUCTS, REASONS, STEPS, TESTIMONIALS } from '../../src/content/home.js';
import { BRAND_ASSETS, CONTACT, NAV_LINKS } from '../../src/content/site.js';

const read = (dir) => readdirSync(dir).filter((f) => f.endsWith('.jsx')).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).join('\n');
const jsx = read('src/home') + read('src/layout') + read('src/components');
const pub = (url) => `public${url}`;

test('every navigation link points at a section that exists', () => {
  for (const [label, href] of NAV_LINKS) {
    assert.match(href, /^#/, `${label} should be an on-page link`);
    assert.ok(jsx.includes(`id="${href.slice(1)}"`), `${label} → ${href} has no matching section id`);
  }
});

test('every icon used in content and components exists in the icon set', () => {
  const fromContent = [...PRODUCTS, ...REASONS, ...STEPS].map((x) => x.icon);
  const fromJsx = [...jsx.matchAll(/name="([\w-]+)"/g)].map((m) => m[1]);
  const fromTernaries = [...jsx.matchAll(/'(user|message-circle|phone|mail|map-pin|zap|database|plug|trending-up)'/g)].map((m) => m[1]);
  for (const name of [...fromContent, ...fromJsx, ...fromTernaries]) {
    assert.ok(ICON_PATHS[name], `icon "${name}" is used but not defined in icon-paths.js`);
  }
});

test('every icon in the set is used somewhere (no dead icons)', () => {
  const content = readFileSync('src/content/home.js', 'utf8') + readFileSync('src/content/site.js', 'utf8');
  for (const name of Object.keys(ICON_PATHS)) {
    if (name === 'sparkles') continue; // fallback for unknown names
    assert.ok(jsx.includes(`'${name}'`) || jsx.includes(`"${name}"`) || content.includes(`'${name}'`), `icon "${name}" is never used`);
  }
});

test('brand, client and partner images exist', () => {
  for (const url of Object.values(BRAND_ASSETS)) assert.ok(existsSync(pub(url)), url);
  for (const [slug] of CLIENTS) assert.ok(existsSync(pub(`/assets/clients/${slug}.png`)), `client logo ${slug}`);
  for (const p of PARTNERS) assert.ok(existsSync(pub(`/assets/partners/${p.slug}.png`)), `partner logo ${p.slug}`);
});

test('no unused images are shipped', () => {
  const used = new Set([
    ...Object.values(BRAND_ASSETS),
    ...CLIENTS.map(([s]) => `/assets/clients/${s}.png`),
    ...PARTNERS.map((p) => `/assets/partners/${p.slug}.png`),
    '/assets/brand/favicon-32.png', '/assets/brand/apple-touch-icon.png',
  ]);
  for (const dir of ['brand', 'clients', 'partners']) {
    for (const f of readdirSync(`public/assets/${dir}`)) {
      assert.ok(used.has(`/assets/${dir}/${f}`), `public/assets/${dir}/${f} is not used by the site`);
    }
  }
});

test('list items have unique keys (React renders lists by key)', () => {
  const unique = (arr, what) => assert.equal(new Set(arr).size, arr.length, `duplicate ${what}`);
  unique(PRODUCTS.map((p) => p.key), 'product key');
  unique(REASONS.map((r) => r.i), 'reason number');
  unique(STEPS.map((s) => s.title), 'step title');
  unique(CLIENTS.map(([s]) => s), 'client slug');
  unique(PARTNERS.map((p) => p.slug), 'partner slug');
  unique(TESTIMONIALS.map((t) => t.name), 'testimonial name');
});

test('contact details are filled in', () => {
  assert.match(CONTACT.mail, /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i);
  assert.match(CONTACT.phone, /^\+?[\d ]{7,}$/);
  assert.ok(CONTACT.addr && CONTACT.footerAddress);
});

/* Content integrity: every link, icon and image the copy refers to really exists.
   Run: node --test tests/unit/*.test.mjs */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import { ICON_PATHS } from '../../src/components/icon-paths.js';
import { AI_SERVICE, CLIENTS, PARTNERS, REASONS, SERVICES, STEPS, TESTIMONIALS, clientLogo, partnerLogo } from '../../src/content/home.js';
import { BRAND_ASSETS, CONTACT, NAV_LINKS } from '../../src/content/site.js';

const read = (dir) => readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.jsx')).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).join('\n');
const jsx = read('src/home') + read('src/layout') + read('src/components');
const pub = (url) => `public${url}`;
/** Every brand image, the smaller copies for phones included. */
const brandImages = Object.values(BRAND_ASSETS).flatMap((a) => [a.src, ...(a.srcSet || '').split(',').filter(Boolean).map((s) => s.trim().split(' ')[0])]);

test('every navigation link points at a section that exists', () => {
  for (const [label, href] of NAV_LINKS) {
    assert.match(href, /^#/, `${label} should be an on-page link`);
    assert.ok(jsx.includes(`id="${href.slice(1)}"`), `${label} → ${href} has no matching section id`);
  }
});

test('every icon used in content and components exists in the icon set', () => {
  const fromContent = [...REASONS, ...STEPS].map((x) => x.icon).concat([...SERVICES, AI_SERVICE].flatMap((s) => s.services.map(([icon]) => icon)));
  const fromJsx = [...jsx.matchAll(/(?:<Icon name|<IconButton icon)="([\w-]+)"/g)].map((m) => m[1]);
  assert.ok(fromJsx.length > 10, 'expected to find icons in the components');
  for (const name of [...fromContent, ...fromJsx]) {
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
  for (const url of brandImages) assert.ok(existsSync(pub(url)), url);
  for (const [slug] of CLIENTS) assert.ok(existsSync(pub(clientLogo(slug))), `client logo ${slug}`);
  for (const p of PARTNERS) assert.ok(existsSync(pub(partnerLogo(p.slug))), `partner logo ${p.slug}`);
});

test('no unused images are shipped', () => {
  const used = new Set([
    ...brandImages, ...CLIENTS.map(([s]) => clientLogo(s)), ...PARTNERS.map((p) => partnerLogo(p.slug)),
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
  unique(SERVICES.map((s) => s.key), 'service group key');
  for (const s of [...SERVICES, AI_SERVICE]) unique(s.services.map(([, name]) => name), `service name in ${s.key}`);
  unique(REASONS.map((r) => r.i), 'reason number');
  unique(STEPS.map((s) => s.title), 'step title');
  unique(CLIENTS.map(([s]) => s), 'client slug');
  unique(PARTNERS.map((p) => p.slug), 'partner slug');
  unique(TESTIMONIALS.map((t) => t.name), 'testimonial name');
});

test('contact details are filled in', () => {
  assert.match(CONTACT.mail, /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i);
  assert.match(CONTACT.phone, /^\+?[\d ]{7,}$/);
  assert.equal(CONTACT.tel, '+234' + CONTACT.phone.replace(/\D/g, '').replace(/^0/, ''), 'the number shown and the number dialled differ');
  assert.ok(CONTACT.addr);
});

test('images are light: nothing over 130 KB, client and partner logos under 30 KB', () => {
  for (const dir of ['brand', 'clients', 'partners']) {
    for (const f of readdirSync(`public/assets/${dir}`)) {
      const kb = statSync(`public/assets/${dir}/${f}`).size / 1024, max = dir === 'brand' ? 130 : 30;
      assert.ok(kb < max, `${dir}/${f} is ${kb.toFixed(0)} KB (limit ${max} KB): save it as WebP at the size it is shown`);
    }
  }
});

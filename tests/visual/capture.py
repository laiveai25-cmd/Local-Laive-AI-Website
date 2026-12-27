"""Deterministic screenshots of a built site (phone 390×844 and laptop 1280×900).

Two passes per size:
  * reduced motion: the whole page, one screen at a time, top to bottom;
  * full motion: one shot per section (incl. the pinned services scroll), the mobile
    menu and the booking window.
Run it on two builds and compare the folders with diff.py (compare.sh does both).

Determinism: a frozen, manually advanced clock (timers, rAF, performance.now), a
seeded Math.random, CSS animations frozen before each shot, and every external
host stubbed (analytics, Cal.com). The brand fonts are the site's own files, so the
screens show the real lettering and real line breaks.

Usage: python3 capture.py <site-dir> <out-dir>
  SIZES=laptop   only that size (phone, laptop; default both)
  THEME=light    light mode (default dark)
Needs: pip install playwright, and Chrome/Chromium (CHROME_PATH to override).
"""
import datetime as dt
import functools
import http.server
import json
import os
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

SEED_RANDOM = """
(() => { let s = 0x2F6B21;
  Math.random = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
})();
"""
FREEZE = """
() => { for (const a of document.getAnimations()) {
  const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
  if (t && t.iterations === Infinity) { a.pause(); a.currentTime = 0; } else { try { a.finish(); } catch (e) {} }
} }
"""
NO_SMOOTH = "document.documentElement.style.scrollBehavior = 'auto'"

VIEWPORTS = {
    'phone': dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1),
    'laptop': dict(viewport={'width': 1280, 'height': 900}, device_scale_factor=1),
}
T0 = dt.datetime(2026, 12, 12, 9, 0, 0)


def chrome_path():
    """CHROME_PATH, else system Chrome, else Playwright's own Chromium."""
    if os.environ.get('CHROME_PATH'):
        return os.environ['CHROME_PATH']
    return '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None


def serve(root):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=str(root))
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_port}'


def stub_external(route):
    url = route.request.url
    if url.endswith('.js') and ('vercel-insights' in url or '/_vercel/' in url):      # Vercel adds this file when it hosts the site
        return route.fulfill(status=200, content_type='application/javascript', body='')
    if url.startswith('http://127.0.0.1'):
        return route.continue_()
    if 'fonts.googleapis.com' in url:       # versions before 27 Dec 2026
        return route.fulfill(status=200, content_type='text/css', body='/* fonts stubbed */')
    return route.abort()


def settle(page, ms=1500):
    # Real-time waits come BEFORE each clock jump: IntersectionObserver callbacks and
    # React commits run on real time, so they must land before fake frames advance.
    page.wait_for_timeout(300)
    page.clock.run_for(ms)
    page.wait_for_timeout(300)
    page.clock.run_for(ms)
    page.wait_for_timeout(300)


def shot(page, path, full=False):
    page.evaluate(FREEZE)
    page.wait_for_timeout(400)          # let Chrome re-draw scaled images at full quality
    page.screenshot(path=str(path), full_page=full, animations='allow')


def section_stops(page):
    """Scroll positions (px) for the motion-on viewport shots, computed from the page."""
    return page.evaluate("""() => {
      const top = (sel) => { const e = document.querySelector(sel); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null; };
      const h = (sel) => { const e = document.querySelector(sel); return e ? e.offsetHeight : 0; };
      const vh = innerHeight, stops = [];
      const add = (name, y) => { if (y !== null) stops.push([name, Math.max(0, Math.round(y))]); };
      const p = top('#services');              // pinned services scroll
      if (h('#services') > 2 * vh) {
        const span = h('#services') - vh;
        [['services-a', 0.0], ['services-b', 0.2], ['services-c', 0.35], ['services-d', 0.5], ['services-e', 0.63], ['services-f', 0.95]]
          .forEach(([n, f]) => add(n, p + span * f));
      } else { add('services', p); }
      ['#why', '#numbers', '#process', '#clients', '#partners'].forEach((s) => add(s.slice(1), top(s)));
      const q = document.querySelector('.quote-wrap');
      if (q) add('quote', top('.quote-wrap') + (q.offsetHeight - vh) * 0.55);
      add('testimonials', top('#testimonials'));
      add('contact', top('#contact'));
      add('footer', document.documentElement.scrollHeight - vh);
      return stops;
    }""")


def run(site, out):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    srv, base = serve(site)
    errors = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=chrome_path(), args=['--disable-gpu', '--font-render-hinting=none', '--hide-scrollbars', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run', '--disable-features=Translate,OptimizationHints,MediaRouter'])
        sizes = os.environ.get('SIZES', ','.join(VIEWPORTS)).split(',')
        for vname, vopts in ((k, v) for k, v in VIEWPORTS.items() if k in sizes):
            for motion in ('reduce', 'motion'):
                ctx = browser.new_context(**vopts, reduced_motion='reduce' if motion == 'reduce' else 'no-preference')
                page = ctx.new_page()
                errs = []
                page.on('pageerror', lambda e, errs=errs: errs.append('pageerror: ' + str(e)))
                page.on('console', lambda m, errs=errs: errs.append(f'console.{m.type}: {m.text}') if m.type == 'error' else None)
                page.route('**/*', stub_external)
                page.add_init_script(SEED_RANDOM)
                if os.environ.get('THEME') == 'light':
                    page.add_init_script("localStorage.setItem('laive-theme', 'light')")
                page.clock.install(time=T0)
                page.clock.pause_at(T0 + dt.timedelta(seconds=1))
                page.goto(base + '/', wait_until='load')
                page.evaluate(NO_SMOOTH)
                # Chrome redraws scaled-down images at a quality that depends on timing, so
                # images use one fixed scaling method on both sides of a comparison.
                # The hero particle field's frame count depends on browser timing, so it is
                # hidden for pixel comparison (smoke.py checks it still draws).
                page.add_style_tag(content='canvas { visibility: hidden !important; } img { image-rendering: pixelated !important; }')
                settle(page, 2500)
                tag = f'{vname}-{motion}'
                if motion == 'reduce':
                    # whole page, one viewport at a time (what a visitor sees, top to bottom)
                    total = page.evaluate('document.documentElement.scrollHeight')
                    vh = VIEWPORTS[vname]['viewport']['height']
                    for k, y in enumerate(range(0, total, vh)):
                        page.evaluate(f'scrollTo(0, {y})')
                        settle(page, 700)
                        shot(page, out / f'{tag}-page-{k:02d}.png')
                else:
                    shot(page, out / f'{tag}-00-hero.png')
                    for i, (name, y) in enumerate(section_stops(page), start=1):
                        page.evaluate(f'scrollTo(0, {y})')
                        settle(page, 2000)
                        shot(page, out / f'{tag}-{i:02d}-{name}.png')
                    # menu (phone) and booking modal (both)
                    page.evaluate('scrollTo(0, 0)')
                    settle(page, 1500)
                    if vname == 'phone':
                        page.locator('header .nav-menu-btn:visible, .dock-menu:visible').first.click()   # before and after the bottom bar took over the menu
                        settle(page, 1500)
                        shot(page, out / f'{tag}-90-menu.png')
                        page.keyboard.press('Escape')
                        settle(page, 800)
                    page.locator('header button:has-text("Book a demo"), header .laive-btn').first.click() if vname == 'laptop' \
                        else page.locator('.hero .laive-btn').first.click()
                    settle(page, 4500)          # Cal.com is blocked here -> loader, then fallback after 7 s
                    shot(page, out / f'{tag}-91-booking.png')
                errors[tag] = errs
                ctx.close()
        browser.close()
    srv.shutdown()
    (out / 'errors.json').write_text(json.dumps(errors, indent=2))
    print('shots:', len(list(out.glob('*.png'))), '| errors:', {k: len(v) for k, v in errors.items()})


if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2])

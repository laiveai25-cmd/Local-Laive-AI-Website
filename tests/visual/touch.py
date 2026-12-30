"""The services animation under a finger and under a mouse wheel, with real touch events:
  * a hard flick plays exactly one stop (STOPS in stage-map.js) and rests, both ways, in from above and
    below, and out at either end;
  * gentle swipes move it along without stopping at the chapters;
  * taps still work; Skip (while the section is pinned) and Back to the top lead where they say;
  * one click of the mouse wheel moves the animation by the same small step everywhere.

Usage: python3 touch.py <site-dir>
"""
import re
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

import capture as C

MAP = (Path(__file__).parents[2] / 'src/home/services/stage-map.js').read_text()
T = {k: int(v) for k, v in re.findall(r'(\w+): (\d+)', re.search(r'export const T = \{(.*?)\}', MAP)[1])}
STOPS = [eval(at, {'T': type('T', (), T)}) for at in re.findall(r'\{ at: ([^,]+), ms', MAP)]
WHERE = "(() => { const r = document.querySelector('.svc-pin').getBoundingClientRect(); return -r.top / (r.height - innerHeight) * %d; })()" % T['end']
# the words of a chapter: all of them above the bottom bar, clear of Back to the top, the tag on one line
COVERED = '''(() => { const on = document.querySelector('.svc-copy .svc-block.on'), out = [];
  const box = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
  const hits = (a, b) => a.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  for (const s of ['.fs-dock', '.to-top']) { const b = document.querySelector(s).getBoundingClientRect();
    for (const e of on.querySelectorAll('b, .svc-li-line, .svc-lead, .svc-title')) if (hits(box(e), b)) out.push(s + ' covers "' + e.textContent + '"'); }
  const tag = on.querySelector('.svc-tag'); if (tag.getClientRects().length && tag.offsetHeight > 40) out.push('the tag takes two lines');
  return out; })()'''
SIZES = {'phone': (390, 844), 'small phone': (360, 640), 'phone sideways': (844, 340)}


class Finger:
    def __init__(self, page, w, h):
        self.page, self.cdp, self.x, self.h = page, page.context.new_cdp_session(page), w * 0.4, h

    def send(self, kind, y=None, when=None):
        """when: the moment on the finger's own clock, so a busy test machine cannot slow a flick down."""
        self.cdp.send('Input.dispatchTouchEvent', {'type': kind, 'timestamp': when or time.time(), 'touchPoints': [] if y is None else [{'x': self.x, 'y': y}]})

    def swipe(self, share, ms, wait):
        """Move the finger by this share of the screen (positive: forward through the page) in ms."""
        y0, dist = self.h * (0.72 if share > 0 else 0.3), self.h * share
        t0, n = time.time(), round(ms / 10)
        self.send('touchStart', y0, t0)
        for i in range(1, n + 1):
            time.sleep(max(0, t0 + i / 100 - time.time()))
            self.send('touchMove', y0 - dist * i / n, t0 + i / 100)
        self.send('touchEnd', when=t0 + ms / 1000 + 0.005)
        self.page.wait_for_timeout(wait)

    def flick(self, way=1, wait=3200):
        self.swipe(0.36 * way, 90, wait)


def phone(browser, base, name, w, h, calm=False):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True, reduced_motion='reduce' if calm else 'no-preference')
    page = ctx.new_page()
    page.route('**/*', C.stub_external)
    page.goto(base + '/', wait_until='load')
    page.wait_for_timeout(2500)
    finger, bad = Finger(page, w, h), []
    at = lambda: page.evaluate(WHERE)
    def put(u):
        page.wait_for_timeout(1500)                            # let the last swipe run out
        page.evaluate("(u) => { const r = document.querySelector('.svc-pin').getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * u / %d, behavior: 'instant' }); }" % T['end'], u)
        page.wait_for_timeout(700)
    def rests(what, stop, early=0):
        if not min(stop, stop + early) - 1.5 < at() < max(stop, stop + early) + 1.5: bad.append(f'{what}: rests at {at():.0f}, not {stop}')

    # in from above, one flick at a time, however far away the first ones start
    for _ in range(12):
        finger.flick(wait=2200)
        if at() > -1: break
    seen = [round(at())]
    rests('in from above', STOPS[0], -STOPS[0])                # or it came to rest by itself just before
    for i, stop in enumerate(STOPS[1:], 1):
        finger.flick(wait=8600 if i == len(STOPS) - 1 else 3200)
        rests(f'flick to stop {i}', stop)
        for what in page.evaluate(COVERED): bad.append(f'stop {i}: {what}')
        seen.append(round(at()))
    page.screenshot(path=f'/tmp/touch-{name.replace(" ", "-")}.png')
    finger.flick()
    if at() <= T['end']: bad.append(f'a flick at the last stop does not leave the section ({at():.0f})')
    # and back
    for _ in range(12):
        if at() < T['end'] + 1: break
        finger.flick(-1, 2200)
    rests('in from below', STOPS[-1], T['end'] - STOPS[-1])
    for stop in STOPS[-2::-1]:
        finger.flick(-1, 5200)
        rests(f'back to {stop}', stop)
    finger.flick(-1)
    if at() >= 0: bad.append(f'a flick back at the first stop does not leave the section ({at():.0f})')
    print(name, '| flicks rest at', seen)

    # gentle swipes: always forward, never held at a chapter
    put(12)
    path = [at()]
    while path[-1] < T['end'] and len(path) < 90:
        finger.swipe(0.3, 650, 500)
        path.append(at())
    steps = [b - a for a, b in zip(path, path[1:])]
    print(name, f'| gentle swipes: {len(steps)}, each moves {min(steps):.0f} to {max(steps[:-1]):.0f}')
    if len(path) >= 90 or min(steps[:-1]) < 0.6 * max(steps[:-1]): bad.append(f'gentle swipes are uneven {[round(s) for s in steps]}')

    # impatient: a second flick while a chapter plays goes on to the next one
    put(STOPS[0])
    finger.flick(wait=900)
    finger.flick(wait=4600)
    rests('two flicks in a row', STOPS[2])
    # a finger that stops before it lets go is not a flick
    put(STOPS[1])
    finger.send('touchStart', h * 0.7)
    for n in range(10): finger.send('touchMove', h * (0.7 - 0.02 * n)); time.sleep(0.01)
    time.sleep(0.25)
    finger.send('touchEnd')
    page.wait_for_timeout(2500)
    if not STOPS[1] < at() < STOPS[2] - 20: bad.append(f'a drag that stops first is taken for a flick ({at():.0f})')
    # sideways and taps
    page.locator('.svc-ch').nth(1).tap()
    page.wait_for_timeout(2500)
    rests('a tap on a chapter name', T['run'] + 62)
    small = page.evaluate("[...document.querySelectorAll('.svc-moves a, .to-top')].filter((e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height) < 43.5 || r.right > innerWidth; }).length")
    if small: bad.append('Skip or Back to the top is too small for a thumb')
    page.locator('.svc-skip').tap()
    page.wait_for_timeout(2500)
    if not -5 < page.evaluate("document.querySelector('#why').getBoundingClientRect().top") < 90: bad.append('Skip does not lead to the next section')
    if page.evaluate("!document.querySelector('.svc-moves').inert"): bad.append('Skip stays after the section')
    put(STOPS[3])
    finger.flick(wait=1500)
    page.locator('.svc-skip').tap()                            # while a chapter plays
    page.wait_for_timeout(2500)
    if at() < T['end']: bad.append('Skip does not work while a chapter plays')
    page.evaluate("window.scrollTo({ top: 1e7, behavior: 'instant' })")
    page.wait_for_timeout(900)
    if page.evaluate("(() => { const a = document.querySelector('.to-top').getBoundingClientRect(); return [...document.querySelectorAll('.foot a, .foot button')].some((e) => { const b = e.getBoundingClientRect(); return b.width && b.left < a.right && a.left < b.right && b.top < a.bottom && a.top < b.bottom; }); })()"): bad.append('Back to the top covers a link in the footer')
    put(200)
    page.locator('.to-top').tap()
    page.wait_for_timeout(3000)
    if not page.evaluate("document.querySelector('.to-top').inert"): bad.append('Back to the top stays on the first screen')
    if page.evaluate('scrollY') > 1: bad.append(f"Back to the top stops at {page.evaluate('scrollY')}")
    ctx.close()
    return [f'{name}: {b}' for b in bad]


def wheel(browser, base):
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.route('**/*', C.stub_external)
    page.goto(base + '/', wait_until='load')
    page.wait_for_timeout(2500)
    page.evaluate("window.scrollTo({ top: document.querySelector('.svc-pin').getBoundingClientRect().top + scrollY, behavior: 'instant' })")
    page.mouse.move(700, 450)
    page.wait_for_timeout(500)
    steps, u = [], page.evaluate(WHERE)
    for _ in range(12):
        page.mouse.wheel(0, 100)
        page.wait_for_timeout(350)
        steps.append(page.evaluate(WHERE) - u); u += steps[-1]
    screens = page.evaluate("document.querySelector('.svc-pin').offsetHeight / innerHeight - 1")
    print(f'laptop | one wheel click moves the animation by {min(steps):.2f} to {max(steps):.2f} of {T["end"]}; {screens:.1f} screens in all')
    page.close()
    return [] if max(steps) - min(steps) < 0.3 and min(steps) > 0 else [f'laptop: uneven wheel steps {steps}']


def main(site):
    srv, base = C.serve(site)
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=C.chrome_path(), args=['--disable-gpu', '--hide-scrollbars', '--disable-background-networking'])
        bad = wheel(browser, base)
        for name, (w, h) in SIZES.items(): bad += phone(browser, base, name, w, h)
        bad += phone(browser, base, 'phone, less motion', 390, 844, calm=True)
        browser.close()
    srv.shutdown()
    print('touch: OK' if not bad else 'touch: FAILED\n  ' + '\n  '.join(bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))

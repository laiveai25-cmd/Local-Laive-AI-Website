"""Browser smoke test of a built site: loads the home page on laptop and phone sizes and fails on
  * any console error or warning, a missing section, a hero particle field that draws nothing (the
    screenshot comparison hides that canvas), or a page that breaks with reduced motion;
  * any animation that does not play by itself on scroll, also with reduced motion and on phones held
    sideways, or a button that starts or stops one (the owner's rule);
  * a light/dark switch that does not switch or does not remember the choice;
  * a menu or booking window that lets the page behind scroll, loses the keyboard, or does not hand
    it back when closed;
  * a page that shows nothing, or no way to book, with scripts switched off;
  * a section that changes height while the page is being scrolled;
  * a phone layout that runs off the side, has text under 12px or has buttons and links too small
    for a thumb (44px).

Usage: python3 smoke.py <site-dir>
"""
import sys

from playwright.sync_api import sync_playwright

import capture as C

EXPECTED_SECTIONS = 10
# with the browser's own bars showing, a sideways phone leaves the page this little height
SIDEWAYS = [(844, 340), (667, 331), (960, 380)]
PHONES = [(390, 844), (360, 640), (844, 390)]
# The "response within one business day" line may go down to 11px: the owner wants it on one line.
PHONE_CHECK = """() => {
  const seen = (e) => e.getClientRects().length && !e.closest('[inert]'), name = (e) => (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30);
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  return {
    sideways: document.documentElement.scrollWidth - innerWidth,
    small: [...document.querySelectorAll('body *')].filter((e) => own(e) && seen(e) && !e.closest('svg, [aria-hidden=true]') && parseFloat(getComputedStyle(e).fontSize) < (e.closest('.contact-note') ? 11 : 12)).map(name),
    taps: [...document.querySelectorAll('a, button')].filter(seen).filter((e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height) < 43.5; }).map(name),
    bars: [...document.querySelectorAll('header :is(button, .laive-btn), .fs-dock :is(button, a)')].filter(seen).map(name),
  };
}"""


def windows(page, vname):
    """Open and close whatever opens over the page, the way a keyboard user would."""
    bad = []
    focus = "document.activeElement.getAttribute('aria-label') || document.activeElement.textContent"
    todo = [('booking', '.hero .laive-btn >> nth=0', 'Close')] + ([('menu', '.dock-menu', 'Close menu')] if vname == 'phone' else [])
    asleep = "[...document.querySelectorAll('[data-motion] > [inert]')].map((e) => e.className).join()"      # Back to the top is, on the first screen
    for name, opener, first in todo:
        button = page.locator(opener)
        button.focus()
        before, resting = page.evaluate(focus), page.evaluate(asleep)
        page.keyboard.press('Enter')
        page.wait_for_timeout(600)
        if page.locator('[role=dialog]').count() != 1:
            bad.append(f'{name} did not open')
            continue
        if page.evaluate(focus) != first: bad.append(f'{name}: focus starts on "{page.evaluate(focus)}"')
        page.mouse.move(6, 300)
        page.mouse.wheel(0, 700)
        page.wait_for_timeout(500)
        if page.evaluate('scrollY') > 0: bad.append(f'{name}: the page behind scrolls')
        for _ in range(9):
            page.keyboard.press('Tab')
            if not page.evaluate("document.activeElement === document.body || !!document.activeElement.closest('[role=dialog]')"):
                bad.append(f'{name}: the Tab key leaves the window')
                break
        page.locator(f'[role=dialog] [aria-label="{first}"]').focus()
        page.keyboard.press('Escape')
        page.wait_for_timeout(300)
        if page.locator('[role=dialog]').count(): bad.append(f'{name}: Escape does not close it')
        if page.evaluate(focus) != before: bad.append(f'{name}: focus is not handed back')
        if page.evaluate(asleep) != resting: bad.append(f'{name}: the page stays asleep after closing')
    return bad


def plays(page):
    """Scroll through like a visitor: does every scroll effect play, with nothing to press first?"""
    def at(selector, share, wait=1500):
        """Scroll so that this share of a tall section has passed."""
        page.evaluate("([s, f]) => { const e = document.querySelector(s), r = e.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * f, behavior: 'instant' }); }", [selector, share])
        page.wait_for_timeout(wait)
    bad = []
    page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
    page.wait_for_timeout(400)
    if page.evaluate("[...document.querySelectorAll('button')].some((b) => /animation/i.test(b.textContent))"): bad.append('a button controls an animation')
    if page.evaluate("getComputedStyle(document.querySelector('#testimonials .fv')).opacity") != '0': bad.append('sections do not fade in')
    lit = "[...document.querySelectorAll('.svc-top + g')].filter((g) => +g.getAttribute('opacity') > 0.9).length"
    seen = []
    for share in (0.02, 0.2, 0.99):
        at('.svc-pin', share)
        seen.append([page.evaluate(lit), page.evaluate("document.querySelectorAll('.svc-svg .run').length"), page.evaluate("[...document.querySelectorAll('.svc-block')].findIndex((b) => b.classList.contains('on'))")])
    if not (seen[0][0] == 0 and seen[1][0] >= 1 and seen[2] == [3, 5, 4]): bad.append(f'the services animation does not follow the scroll {seen}')
    if page.evaluate("Math.max(...document.querySelector('.svc').getAnimations({ subtree: true }).map((a) => a.effect.getComputedTiming().duration))") < 1000: bad.append('the services scenes do not move')
    at('.quote-wrap', 0.4)
    words = page.evaluate("(() => { const w = [...document.querySelectorAll('.qw .w')].map((e) => getComputedStyle(e).color); return [w[0], w.at(-1)]; })()")
    if words[0] == words[1]: bad.append('the quote does not light up word by word')
    page.evaluate("(() => { const s = document.querySelector('.proc-steps').getBoundingClientRect(); window.scrollTo({ top: s.top + scrollY + s.height / 2 - innerHeight * 0.6, behavior: 'instant' }); })()")
    page.wait_for_timeout(1500)
    fill = page.evaluate("new DOMMatrix(getComputedStyle(document.querySelector('.proc-fill')).transform).d")
    if not 0.1 < fill < 0.95: bad.append(f'the process line does not fill with the scroll ({fill:.2f})')
    return bad


def sideways(page):
    """Phones held sideways: in every chapter the words fit between the tabs and the edge of the screen."""
    bad = []
    for share in (0, 0.17, 0.34, 0.47, 0.98):
        page.evaluate("(f) => { const r = document.querySelector('.svc-pin').getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * f, behavior: 'instant' }); }", share)
        page.wait_for_timeout(1900)
        above, below = page.evaluate("""(() => {
          const parts = [...document.querySelector('.svc-block.on').children].map((e) => e.getBoundingClientRect()).filter((r) => r.height);
          return [Math.min(...parts.map((r) => r.top)) - document.querySelector('.svc-top-row').getBoundingClientRect().bottom, innerHeight - Math.max(...parts.map((r) => r.bottom))];
        })()""")
        if above < 0 or below < 6: bad.append(f'services words do not fit at {share} ({above:.0f} above, {below:.0f} below)')
    return bad


def main(site):
    srv, base = C.serve(site)
    problems = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=C.chrome_path(), args=['--disable-gpu', '--hide-scrollbars', '--disable-background-networking'])
        for vname, vopts in C.VIEWPORTS.items():
            ctx = browser.new_context(**vopts)
            page = ctx.new_page()
            errs = []
            page.on('pageerror', lambda e, errs=errs: errs.append('pageerror: ' + str(e)))
            page.on('console', lambda m, errs=errs: errs.append(f'console.{m.type}: {m.text}') if m.type in ('error', 'warning') and 'ERR_FAILED' not in m.text else None)   # ERR_FAILED: Cal.com, blocked here on purpose
            page.route('**/*', C.stub_external)
            page.goto(base + '/', wait_until='load')
            page.wait_for_timeout(2500)
            info = page.evaluate("""() => {
              const cv = document.querySelector('.field'); let lit = 0;
              if (cv) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
                        for (let i = 3; i < d.length; i += 4) if (d[i]) lit++; }
              return { sections: document.querySelectorAll('[data-hud]').length, lit,
                       h1: !!document.querySelector('h1') };
            }""")
            print(vname, info)
            # the end of the services scroll: all five AI scenes playing, all three rows lit
            page.evaluate("() => { const e = document.querySelector('.svc-pin'); window.scrollTo({ top: e.getBoundingClientRect().bottom + scrollY - innerHeight - 4, behavior: 'instant' }); }")
            page.wait_for_timeout(1800)
            ai = page.evaluate("[document.querySelectorAll('.svc-svg .run').length, document.querySelectorAll('.svc-jobs .hot').length]")
            print(vname, 'AI scenes playing, rows lit', ai)
            if ai != [5, 3]: problems.append(f'{vname}: AI chapter incomplete {ai}')
            tall = "[...document.querySelectorAll('main > *, .foot')].map((e) => Math.round(e.getBoundingClientRect().height))"
            before, total = page.evaluate(tall), page.evaluate('document.documentElement.scrollHeight')
            for y in range(0, total, int(vopts['viewport']['height'] * 0.6)):
                page.evaluate(f"window.scrollTo({{ top: {y}, behavior: 'instant' }})")
                page.wait_for_timeout(120)
                if page.evaluate(tall) != before:
                    problems.append(f'{vname}: a section changes height while scrolling, near {y}px')
                    break
            page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
            theme = lambda: page.evaluate("[document.documentElement.dataset.theme, getComputedStyle(document.body).backgroundColor]")
            before = theme()
            page.evaluate("document.querySelector('.theme-btn').click()")
            page.wait_for_timeout(900)
            after = theme()
            page.reload(wait_until='load')
            page.wait_for_timeout(600)
            kept = theme()
            print(vname, 'theme', before, '->', after, '| after reload', kept)
            if before[0] != 'dark' or after[0] != 'light' or before[1] == after[1]: problems.append(f'{vname}: theme switch does not work')
            if kept != after: problems.append(f'{vname}: theme choice is not remembered')
            if errs: problems.append(f'{vname}: {errs}')
            problems += [f'{vname}: {x}' for x in windows(page, vname)]
            if info['sections'] != EXPECTED_SECTIONS: problems.append(f"{vname}: {info['sections']} sections")
            if info['lit'] < 1000: problems.append(f'{vname}: hero particles not drawing')
            if not info['h1']: problems.append(f'{vname}: no headline')
            ctx.close()

            # the same page for a visitor who has asked for less motion
            ctx = browser.new_context(**vopts, reduced_motion='reduce')
            page = ctx.new_page()
            still = []
            page.on('pageerror', lambda e, still=still: still.append(str(e)))
            page.route('**/*', C.stub_external)
            page.goto(base + '/', wait_until='load')
            page.wait_for_timeout(1200)
            n = page.evaluate("document.querySelectorAll('[data-hud]').length")
            print(vname, 'reduced motion: sections', n, 'errors', still)
            if still or n != EXPECTED_SECTIONS: problems.append(f'{vname} reduced motion: {n} sections, {still}')
            page.evaluate("document.querySelector('#process').scrollIntoView({behavior: 'instant'})")
            page.wait_for_timeout(1500)
            drawing = "document.querySelector('.field').toDataURL()"
            before = page.evaluate(drawing)
            page.wait_for_timeout(900)
            if before == page.evaluate(drawing): problems.append(f'{vname} reduced motion: the particles stand still below the hero')
            problems += [f'{vname} reduced motion: {x}' for x in plays(page)]
            ctx.close()
        ctx = browser.new_context(java_script_enabled=False)
        page = ctx.new_page()
        page.route('**/*', C.stub_external)
        page.goto(base + '/')
        page.wait_for_timeout(1800)
        hidden = page.locator('main *, .foot *').evaluate_all("(all) => all.filter((e) => !e.closest('.svc, [aria-hidden=true]') && (getComputedStyle(e).visibility === 'hidden' || getComputedStyle(e).opacity === '0')).map((e) => e.className)")
        print('no scripts: hidden parts', hidden, '| book link', page.locator('.hero .laive-btn').first.get_attribute('href'))
        if [c for c in hidden if 'quote-cite' not in c]: problems.append(f'no scripts: hidden {hidden}')
        ctx.close()
        for w, h in SIDEWAYS:
            ctx = browser.new_context(viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True)
            page = ctx.new_page()
            page.route('**/*', C.stub_external)
            page.goto(base + '/', wait_until='load')
            page.wait_for_timeout(2300)
            found = sideways(page)
            print(f'{w}x{h} sideways:', found or 'fits')
            problems += [f'{w}x{h} sideways: {x}' for x in found]
            ctx.close()
        for w, h in PHONES:
            ctx = browser.new_context(viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True)
            page = ctx.new_page()
            page.route('**/*', C.stub_external)
            page.goto(base + '/', wait_until='load')
            page.wait_for_timeout(2600)
            r = page.evaluate(PHONE_CHECK)
            print(f'phone {w}x{h}', r)
            if r['sideways'] or r['small'] or r['taps']: problems.append(f'phone {w}x{h}: {r}')
            if sum('Book' in b for b in r['bars']) != 1 or sum('menu' in b for b in r['bars']) != 1: problems.append(f"phone {w}x{h}: bars {r['bars']}")
            ctx.close()
        browser.close()
    srv.shutdown()
    print('smoke: OK' if not problems else 'smoke: FAILED\n  ' + '\n  '.join(problems))
    return 0 if not problems else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))

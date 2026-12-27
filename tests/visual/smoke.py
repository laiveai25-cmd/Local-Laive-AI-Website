"""Browser smoke test of a built site: loads the home page on laptop and phone sizes and
fails on any console error/warning, a missing section, an unfinished intro, a hero
particle field that draws nothing (the screenshot comparison hides that canvas), a page
that breaks with reduced motion, a light/dark switch that does not switch or does not
remember the choice, or a phone layout that runs off the side, has text under 12px or
has buttons and links too small for a thumb (44px).

Usage: python3 smoke.py <site-dir>
"""
import sys

from playwright.sync_api import sync_playwright

import capture as C

EXPECTED_SECTIONS = 10
PHONES = [(390, 844), (360, 640), (844, 390)]
PHONE_CHECK = """() => {
  const seen = (e) => e.getClientRects().length && !e.closest('[inert]'), name = (e) => (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30);
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  return {
    sideways: document.documentElement.scrollWidth - innerWidth,
    small: [...document.querySelectorAll('body *')].filter((e) => own(e) && seen(e) && !e.closest('svg, [aria-hidden=true]') && parseFloat(getComputedStyle(e).fontSize) < 12).map(name),
    taps: [...document.querySelectorAll('a, button')].filter(seen).filter((e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height) < 43.5; }).map(name),
    bars: [...document.querySelectorAll('header button, .fs-dock button')].filter(seen).map(name),
  };
}"""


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
            page.on('console', lambda m, errs=errs: errs.append(f'console.{m.type}: {m.text}') if m.type in ('error', 'warning') else None)
            page.route('**/*', C.stub_external)
            page.goto(base + '/', wait_until='load')
            page.wait_for_timeout(3500)
            info = page.evaluate("""() => {
              const cv = document.querySelector('.field'); let lit = 0;
              if (cv) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
                        for (let i = 3; i < d.length; i += 4) if (d[i]) lit++; }
              return { sections: document.querySelectorAll('[data-hud]').length, lit,
                       preloaderGone: !document.querySelector('.pre'), h1: !!document.querySelector('h1') };
            }""")
            print(vname, info)
            # the end of the services scroll: all five AI scenes playing, all three rows lit
            page.evaluate("() => { const e = document.querySelector('.svc-pin'); window.scrollTo({ top: e.getBoundingClientRect().bottom + scrollY - innerHeight - 4, behavior: 'instant' }); }")
            page.wait_for_timeout(1800)
            ai = page.evaluate("[document.querySelectorAll('.svc-svg .run').length, document.querySelectorAll('.svc-jobs .hot').length]")
            print(vname, 'AI scenes playing, rows lit', ai)
            if ai != [5, 3]: problems.append(f'{vname}: AI chapter incomplete {ai}')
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
            if info['sections'] != EXPECTED_SECTIONS: problems.append(f"{vname}: {info['sections']} sections")
            if info['lit'] < 1000: problems.append(f'{vname}: hero particles not drawing')
            if not info['preloaderGone']: problems.append(f'{vname}: intro did not finish')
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

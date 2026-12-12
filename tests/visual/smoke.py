"""Browser smoke test of a built site: loads the home page on laptop and phone sizes and
fails on any console error/warning, a missing section, an unfinished intro, or a hero
particle field that draws nothing (the screenshot comparison hides that canvas).

Usage: python3 smoke.py <site-dir>
"""
import sys

from playwright.sync_api import sync_playwright

import capture as C

EXPECTED_SECTIONS = 10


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
              const cv = document.querySelector('.hero-canvas'); let lit = 0;
              if (cv) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
                        for (let i = 3; i < d.length; i += 4) if (d[i]) lit++; }
              return { sections: document.querySelectorAll('[data-hud]').length, lit,
                       preloaderGone: !document.querySelector('.pre'), h1: !!document.querySelector('h1') };
            }""")
            print(vname, info)
            if errs: problems.append(f'{vname}: {errs}')
            if info['sections'] != EXPECTED_SECTIONS: problems.append(f"{vname}: {info['sections']} sections")
            if info['lit'] < 1000: problems.append(f'{vname}: hero particles not drawing')
            if not info['preloaderGone']: problems.append(f'{vname}: intro did not finish')
            if not info['h1']: problems.append(f'{vname}: no headline')
            ctx.close()
        browser.close()
    srv.shutdown()
    print('smoke: OK' if not problems else 'smoke: FAILED\n  ' + '\n  '.join(problems))
    return 0 if not problems else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))

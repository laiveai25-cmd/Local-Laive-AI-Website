"""How soon can a visitor read the headline and press the buttons? Opens the built site on slow
connections and fails if that takes longer than LIMIT seconds on any of them.

  headline  the words are on screen and nothing covers them
  buttons   "Book a demo" and "See what we do" are on screen and lead somewhere
  font      the headline is in its real font (before that, a stand-in of the same width)
  awake     the script has taken over: windows, switches and animation work
  moved     how much things jumped about while loading (0 = nothing; Google asks for under 0.1)

"slow 4G" is the preset of that name in Chrome's developer tools: over half a second of delay on every
request. Phones are also slowed to a quarter of this machine's speed.

Usage: python3 speed.py <site-dir>        LIMIT=2.0 RUNS=3 to change
"""
import functools
import gzip
import http.server
import os
import sys
import threading

from playwright.sync_api import sync_playwright

import capture as C

LIMIT, RUNS = float(os.environ.get('LIMIT', 2)), int(os.environ.get('RUNS', 3))
MBIT = 1e6 / 8
#        name        (delay ms, down, up)
NETS = {'fibre': (20, 30 * MBIT, 10 * MBIT), '4G': (85, 10 * MBIT, 4 * MBIT), 'slow 4G': (562.5, 1.44 * MBIT, 0.675 * MBIT)}
SCREENS = {'phone': (dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True), 4), 'laptop': (dict(viewport={'width': 1366, 'height': 768}), 2)}
WATCH = """
window.seen = { moved: 0 };
new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) seen.moved += e.value; })).observe({ type: 'layout-shift', buffered: true });
(function look() {
  const now = performance.now(), h = document.querySelector('.hero-h1'), b = [...document.querySelectorAll('.hero-row .laive-btn')];
  const shows = (e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); let o = 1; for (let n = e; n; n = n.parentElement) o *= getComputedStyle(n).opacity; return o > 0.95 && !!t && (e.contains(t) || t.contains(e)); };
  if (h && !seen.headline && shows(h.querySelector('.ht-w'))) seen.headline = now;
  if (b.length === 2 && !seen.buttons && b.every(shows) && b.every((e) => e.href || Object.keys(e).some((k) => k.startsWith('__reactProps')))) seen.buttons = now;
  if (h && !seen.font && [...document.fonts].some((f) => f.family.includes('Michroma') && !f.family.includes('stand-in') && f.status === 'loaded')) seen.font = now;
  if (b[0] && !seen.awake && Object.keys(b[0]).some((k) => k.startsWith('__reactProps'))) seen.awake = now;
  requestAnimationFrame(look);
})();
"""


class Zipped(http.server.SimpleHTTPRequestHandler):
    """Compresses text the way a real host does."""
    protocol_version = 'HTTP/1.1'

    def log_message(self, *a):
        pass

    def do_GET(self):
        file = self.translate_path(self.path.split('?')[0])
        file = os.path.join(file, 'index.html') if os.path.isdir(file) else file
        if not os.path.isfile(file):
            return self.send_error(404)
        body = open(file, 'rb').read()
        self.send_response(200)
        self.send_header('Content-Type', self.guess_type(file))
        if file.endswith(('.html', '.js', '.css')):
            body = gzip.compress(body, 6)
            self.send_header('Content-Encoding', 'gzip')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main(site):
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Zipped, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    late = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=C.chrome_path(), args=['--no-sandbox'])
        for net, (delay, down, up) in NETS.items():
            for screen, (opts, slower) in SCREENS.items():
                runs = []
                for _ in range(RUNS):
                    ctx = browser.new_context(**opts)
                    page = ctx.new_page()
                    page.route(lambda u: not u.startswith('http://127.0.0.1'), lambda r: r.abort())
                    page.add_init_script(WATCH)
                    cdp = ctx.new_cdp_session(page)
                    cdp.send('Network.enable')
                    cdp.send('Network.emulateNetworkConditions', dict(offline=False, latency=delay, downloadThroughput=down, uploadThroughput=up))
                    cdp.send('Emulation.setCPUThrottlingRate', dict(rate=slower))
                    page.goto(f'http://127.0.0.1:{srv.server_port}/', wait_until='load')
                    page.wait_for_timeout(3500)
                    r = page.evaluate("({ ...seen, paint: performance.getEntriesByName('first-contentful-paint')[0].startTime, kb: (performance.getEntriesByType('navigation')[0].transferSize + performance.getEntriesByType('resource').reduce((a, e) => a + e.transferSize, 0)) / 1024 })")
                    r['headline'], r['buttons'] = max(r.get('headline', 9e9), r['paint']), max(r.get('buttons', 9e9), r['paint'])
                    runs.append(r)
                    ctx.close()
                mid = sorted(runs, key=lambda r: max(r['headline'], r['buttons']))[len(runs) // 2]
                s = lambda k: f"{mid[k] / 1000:.2f}s" if k in mid else '  -  '
                print(f"{net:8} {screen:7} headline {s('headline')}  buttons {s('buttons')}  font {s('font')}  awake {s('awake')}  moved {mid['moved']:.3f}  {mid['kb']:.0f} KB")
                if max(mid['headline'], mid['buttons']) > LIMIT * 1000:
                    late.append(f'{net} {screen}')
        browser.close()
    srv.shutdown()
    print(f'speed: OK, headline and buttons within {LIMIT}s everywhere' if not late else f'speed: TOO SLOW (over {LIMIT}s) on ' + ', '.join(late))
    return 1 if late else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))

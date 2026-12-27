/* A row of cards that scrolls sideways, has its own scroll bar and drifts slowly by itself.
   It stays an ordinary scroller (touch, trackpad, Shift + wheel and arrow keys all work); this
   adds dragging with a mouse, the bar, and the drift, which gives way as soon as the visitor
   hovers over the row, touches it or scrolls it. Used by components/ScrollRow.jsx. */
import { MOTION, onPhone, prefersReducedMotion } from './settings.js';

const FADE = 48;                                            // px: how wide the soft edges are (styles/scroll-row.css)
const LAPTOP = { speed: 24, first: 4000, rest: 5000 };      // drift in px a second; ms before the first step and between steps
const PHONE = { speed: 90, first: 7000, rest: 9000 };
const SNAP_BACK = 280;                                      // ms to line the nearest card up after a drag on a phone

/** row: the element that scrolls. bar: the track, holding one element, the thumb. Returns the clean-up. */
export function scrollRow(row, bar) {
  const thumb = bar.firstElementChild;
  const timing = () => (onPhone() ? PHONE : LAPTOP);
  const pace = MOTION && (prefersReducedMotion() ? 0.55 : 1);   // devices that ask for less motion get a gentler drift
  let seen = false, hover = false, taken = false;               // taken: the visitor has moved it, so the drift stops until it is next on screen
  let touch = null, drag = null, glide = null;                  // what is moving it right now
  let dir = 1, wait = 0, last = 0, raf = 0, idle = 0;

  const max = () => row.scrollWidth - row.clientWidth;
  const stops = () => [...row.children].map((card) => Math.min(max(), card.offsetLeft - row.children[0].offsetLeft));

  /* ---- the bar and the soft edges follow the scroll ---- */
  const paint = () => {
    const seenWidth = row.clientWidth, x = row.scrollLeft, end = max();
    bar.style.visibility = end > 2 ? '' : 'hidden';
    thumb.style.width = `${(seenWidth / row.scrollWidth) * 100}%`;
    thumb.style.transform = `translateX(${(x / seenWidth) * 100}%)`;
    row.style.setProperty('--fl', `${Math.max(0, Math.min(FADE, x))}px`);
    row.style.setProperty('--fr', `${Math.max(0, Math.min(FADE, end - x))}px`);
  };

  /* ---- moving it from code: snapping has to be off meanwhile, or the browser fights back ---- */
  const free = () => { row.style.scrollSnapType = 'none'; };
  const land = () => { row.style.scrollSnapType = ''; };
  const moveTo = (x) => { free(); row.scrollLeft = x; };
  const glideTo = (to, ms, then) => { free(); glide = { from: row.scrollLeft, to, t: 0, ms, then }; };
  const take = () => { taken = true; glide = null; };
  const settle = () => {                                    // after the visitor lets go on a phone, line the nearest card up again
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (touch || drag || glide || row.style.scrollSnapType !== 'none') return;
      if (!onPhone()) { land(); return; }
      const x = row.scrollLeft, nearest = stops().reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
      glideTo(nearest, SNAP_BACK, land);
    }, 160);
  };

  /* ---- the drift: one card at a time, to the end and back ---- */
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(50, now - last);
    last = now;
    if (glide && (glide.then || (!hover && !touch))) {
      glide.t += dt;
      const p = Math.min(1, glide.t / glide.ms);
      row.scrollLeft = glide.from + (glide.to - glide.from) * (0.5 - Math.cos(Math.PI * p) / 2);
      if (p === 1) {
        const drifted = !glide.then;
        glide = null;
        land();
        if (drifted) wait = timing().rest;
      }
      return;
    }
    if (!pace || hover || taken || touch || drag || max() < 3) return;
    if ((wait -= dt) > 0) return;
    const x = row.scrollLeft, ahead = stops().filter((s) => (dir > 0 ? s > x + 2 : s < x - 2));
    if (!ahead.length) { dir = -dir; return; }
    const to = dir > 0 ? ahead[0] : ahead[ahead.length - 1];
    glideTo(to, (Math.abs(to - x) / (timing().speed * pace)) * 1000);
  };
  const onScreen = (now) => {
    if (now === seen) return;
    seen = now;
    cancelAnimationFrame(raf);
    if (now) { taken = hover = false; wait = timing().first; last = performance.now(); raf = requestAnimationFrame(tick); }
    else { glide = null; land(); }
  };

  /* ---- the visitor ---- */
  const gone = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: gone.signal, passive: true });
  on(row, 'scroll', () => { paint(); settle(); });
  on(row, 'pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  on(row, 'pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; wait = Math.max(wait, 1200); } });
  on(row, 'wheel', (e) => { if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) take(); });
  on(row, 'keydown', (e) => { if (/^(Arrow(Left|Right)|Home|End)$/.test(e.key)) take(); });
  on(row, 'focusin', (e) => { if (e.target.matches(':focus-visible')) take(); });

  /* a finger: a sideways swipe takes the row over, scrolling the page past it does not */
  on(row, 'touchstart', (e) => { touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, how: '' }; });
  on(row, 'touchmove', (e) => {
    if (!touch || touch.how) return;
    const dx = Math.abs(e.touches[0].clientX - touch.x), dy = Math.abs(e.touches[0].clientY - touch.y);
    if (Math.max(dx, dy) < 8) return;
    touch.how = dx > dy ? 'side' : 'page';
    if (dx > dy) take();
  });
  const lift = () => { if (touch && !touch.how) take(); touch = null; wait = Math.max(wait, 2500); settle(); };
  on(row, 'touchend', lift);
  on(row, 'touchcancel', lift);

  /* a mouse can drag the cards or the bar */
  on(row, 'pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('a')) drag = { x: e.clientX, from: row.scrollLeft, id: e.pointerId, moved: false };
  });
  on(row, 'pointermove', (e) => {
    if (!drag || drag.ratio) return;
    const d = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(d) < 5) return;
      drag.moved = true;
      take();
      row.setPointerCapture(drag.id);
      row.classList.add('grab');
      window.getSelection()?.removeAllRanges();
    }
    moveTo(drag.from - d);
  });
  on(bar, 'pointerdown', (e) => {
    take();
    const track = bar.getBoundingClientRect(), t = thumb.getBoundingClientRect(), room = Math.max(1, track.width - t.width);
    if (e.clientX < t.left || e.clientX > t.right) moveTo(((e.clientX - track.left - t.width / 2) / room) * max());
    drag = { x: e.clientX, from: row.scrollLeft, ratio: max() / room };
    bar.setPointerCapture(e.pointerId);
    bar.classList.add('grab');
  });
  on(bar, 'pointermove', (e) => { if (drag?.ratio) moveTo(drag.from + (e.clientX - drag.x) * drag.ratio); });
  const drop = () => { drag = null; row.classList.remove('grab'); bar.classList.remove('grab'); settle(); };
  for (const el of [row, bar]) { on(el, 'pointerup', drop); on(el, 'pointercancel', drop); }

  const view = new IntersectionObserver(([e]) => onScreen(e.isIntersecting), { threshold: 0.35 });
  const size = new ResizeObserver(paint);
  view.observe(row);
  size.observe(row);
  paint();
  return () => { gone.abort(); view.disconnect(); size.disconnect(); cancelAnimationFrame(raf); clearTimeout(idle); };
}

/* Touch screens: how a finger moves the services animation.
   A hard flick plays exactly one stop (STOPS in stage-map.js) and rests there. A gentle swipe moves
   the animation with the finger and glides out, through every chapter without stopping.
   Mouse wheels, trackpads, keys and links scroll as anywhere else on the page.

   While the section is pinned, scrolling only drives the animation: the page itself stands still.
   So the finger's movement is taken over there, and handed back to the browser on the way out. */
import { useEffect, useRef } from 'react';
import { clamp01, useScrollFrame } from '../../lib/scroll.js';
import { MOTION } from '../../lib/settings.js';
import { STOPS, T } from './stage-map.js';

export const HARD = 0.7;         // how fast a finger lets go to count as a hard flick, in pixels per millisecond
const GLIDE = 400;               // how long a gentle swipe takes to run out, in milliseconds
const PATIENCE = 500;            // a second flick within this time of the first is the same flick
const FIRST = STOPS[0].at, LAST = STOPS.at(-1).at;

/** Starts and ends softly, steady in between. */
const soft = (x, a = 0.22) => (x < a ? x * x : x > 1 - a ? 2 * a * (1 - a) - (1 - x) ** 2 : a * (2 * x - a)) / (2 * a * (1 - a));

/** section: the ref of the section; measure: where its pinned part stands ({ top, h }); span(): how far it scrolls. */
export function useChapterSteps(section, measure, span) {
  /* touch: the finger on the screen. play: a move to a stop. glide: a gentle swipe running out.
     hold: stay on a stop until the browser's own momentum is spent. arrive: a hard flick on its way in. */
  const s = useRef({ touch: null, play: null, glide: null, hold: null, arrive: null }).current;

  const yOf = (u) => measure.current.top + (span() * u) / T.end;
  const uOf = (y) => ((y - measure.current.top) / span()) * T.end;
  const go = (y) => window.scrollTo({ top: y, behavior: 'instant' });
  const playTo = (to, ms) => {
    s.glide = s.arrive = s.hold = null;
    s.play = { from: uOf(window.scrollY), to, ms, t0: performance.now() };
  };

  useScrollFrame((y, v, raw) => {
    if (!section.current) return;
    const now = performance.now(), u = uOf(raw);
    /* between the first and the last stop every up-and-down swipe is ours, so the browser need not start one */
    section.current.classList.toggle('svc-hold', u > FIRST + 1 && u < LAST - 1 && (window.visualViewport?.scale ?? 1) < 1.01);
    if (s.play) {
      const { from, to, ms, t0 } = s.play, x = clamp01((now - t0) / ms);
      go(yOf(from + (to - from) * soft(x)));
      if (x === 1) { s.play = null; s.hold = { at: yOf(to), until: now + 250 }; }
    } else if (s.hold) {
      if (Math.abs(raw - s.hold.at) > 1) { go(s.hold.at); s.hold.until = now + 250; }
      if (now > s.hold.until) s.hold = null;
    } else if (s.glide) {
      const g = s.glide, dt = Math.min(50, now - g.t);
      g.t = now; g.y += g.v * dt; g.v *= Math.exp(-dt / GLIDE);
      go(g.y);
      if (Math.abs(g.v) < 0.02) s.glide = null;
    } else if (s.arrive) {
      if (now > s.arrive.until) s.arrive = null;
      else if (s.arrive.dir > 0 ? u >= FIRST : u <= LAST) playTo(s.arrive.dir > 0 ? FIRST : LAST, 300);
    }
  });

  useEffect(() => {
    const el = section.current;
    if (!MOTION) return;

    /** The stop a hard flick leads to, or nothing when it leads out of the section. */
    const next = (dir, t) => {
      const u = uOf(window.scrollY), was = t.was && Math.sign(t.was.to - t.was.from) === dir ? t.was : null;
      if (dir > 0 && t.u < 0 && u < FIRST + 40) return STOPS[0];          // on the way in: the near end first
      if (dir < 0 && t.u > T.end && u > LAST - 40) return STOPS.at(-1);
      if (was && t.t0 - was.t0 < PATIENCE) return STOPS.find((p) => p.at === was.to);
      const from = was ? was.to : t.u;                          // a flick while one plays: on to the one after it
      return dir > 0
        ? STOPS.find((p) => p.at > Math.max(from + 3, u - 12))
        : [...STOPS].reverse().find((p) => p.at < Math.min(from - 3, u + 12));
    };
    const step = (dir, t) => {
      const to = next(dir, t), u = uOf(window.scrollY);
      if (!to) return false;
      const i = STOPS.indexOf(to), other = STOPS[i - dir];
      const full = dir > 0 ? to.ms : other.ms * 0.6;            // backwards there is nothing new to read
      const share = other ? Math.abs(to.at - u) / Math.abs(to.at - other.at) : 0;
      playTo(to.at, Math.max(450, full * Math.min(1.2, share)));
      return true;
    };
    const leave = (dir) => {
      const { top, h } = measure.current;
      playTo(uOf(dir > 0 ? top + h : top - window.innerHeight * 0.8), 900);
    };

    const start = (e) => {
      const f = e.touches[0];
      if (e.touches.length > 1 || e.target.closest?.('[role=dialog]')) { s.touch = null; return; }
      s.touch = { x: f.clientX, y: f.clientY, last: f.clientY, t0: performance.now(), u: uOf(window.scrollY), was: s.play, ours: null, trail: [], held: el.classList.contains('svc-hold') };
      s.glide = s.arrive = s.hold = null;
    };
    /* first on the section (may stop the browser from scrolling), then on the window (only watches) */
    const drag = (e) => {
      const t = s.touch, f = e.touches[0];
      if (!t || e.touches.length > 1) return;
      const dx = f.clientX - t.x, dy = f.clientY - t.y;
      if (t.ours === null) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 3) return;
        const u = uOf(window.scrollY), out = dy < 0 ? u >= LAST - 1 : u <= FIRST + 1;
        const pinned = u > -1 && u < T.end + 1, zoomed = (window.visualViewport?.scale ?? 1) > 1.01;
        t.ours = Math.abs(dy) >= Math.abs(dx) && pinned && !zoomed && (t.held || (!out && e.cancelable));
        if (t.ours) { s.play = null; t.at = window.scrollY; }
      }
      if (!t.ours) return;
      if (e.cancelable) e.preventDefault();
      t.at -= f.clientY - t.last;
      t.last = f.clientY;
      go(t.at);
    };
    const watch = (e) => {
      if (!s.touch) return;
      if (e.touches.length > 1) { s.touch = null; return; }
      const { trail } = s.touch, now = e.timeStamp;             // when the finger moved, however busy the page is
      trail.push([now, e.touches[0].clientY]);
      while (trail.length > 2 && now - trail[0][0] > 100) trail.shift();
    };
    const end = (e) => {
      const t = s.touch;
      s.touch = null;
      if (t && !t.ours && e.target.closest?.('a, button')) s.play = null;   // a tap on a link or a button: that decides now
      if (!t || t.trail.length < 2) return;
      const [t1, y1] = t.trail[0], [t2, y2] = t.trail.at(-1);
      const v = e.timeStamp - t2 > 80 ? 0 : (y1 - y2) / Math.max(8, t2 - t1);     // held still before letting go: no speed
      const dir = Math.sign(v), hard = Math.abs(v) >= HARD;
      if (t.ours) {
        if (!hard) s.glide = { v, y: t.at, t: performance.now() };
        else if (!step(dir, t)) leave(dir);
        return;
      }
      if (t.ours === null && s.play) return;                    // a tap lets it play on
      s.play = null;
      if (!hard) return;
      const u = uOf(window.scrollY);
      if (u < 0 ? dir > 0 : u > T.end && dir < 0) s.arrive = { dir, until: performance.now() + 4000 };
      else if (u >= 0 && u <= T.end) step(dir, t);
    };
    const drop = () => { s.touch = null; };

    el.addEventListener('touchmove', drag, { passive: false });
    const on = [['touchstart', start], ['touchmove', watch], ['touchend', end], ['touchcancel', drop]];
    on.forEach(([name, fn]) => window.addEventListener(name, fn, { passive: true }));
    return () => {
      el.removeEventListener('touchmove', drag);
      on.forEach(([name, fn]) => window.removeEventListener(name, fn));
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

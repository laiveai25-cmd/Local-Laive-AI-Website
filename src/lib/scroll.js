/* One shared, smoothed scroll loop. Every scroll-driven effect subscribes here
   instead of adding its own scroll listener (design-language rule §8). */
import { useEffect, useRef, useState } from 'react';
import { MOTION } from './settings.js';

const ScrollBus = {
  raw: 0, y: 0, v: 0, ease: MOTION === 0 ? 1 : 0.11, subs: new Set(), running: false,
  start() {
    if (this.running) return;
    this.running = true;
    const loop = () => {
      this.raw = window.scrollY || 0;
      const prev = this.y;
      this.y += (this.raw - this.y) * this.ease;
      if (Math.abs(this.raw - this.y) < 0.05) this.y = this.raw;
      this.v = this.y - prev;
      this.subs.forEach((fn) => { try { fn(this.y, this.v, this.raw); } catch (e) { /* one bad subscriber must not stop the loop */ } });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },
};

/** Call fn(smoothedY, velocity, rawY) on every frame. */
export function useScrollFrame(fn, deps = []) {
  useEffect(() => {
    ScrollBus.start();
    ScrollBus.subs.add(fn);
    return () => ScrollBus.subs.delete(fn);
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

/** True once the page has scrolled past at() pixels, false again above it. */
export function useScrolledPast(at) {
  const [past, setPast] = useState(false);
  useScrollFrame((y, v, raw) => setPast(raw > at()));
  return past;
}

/* Everything that remembers a position on the page measures again when the page's height or the
   window changes: a rotated phone, fonts or pictures arriving, "Play the animation". */
const measurers = new Set();
let watching = null;
export function onLayoutChange(fn) {
  const all = () => measurers.forEach((m) => m());
  if (!watching) {
    watching = new ResizeObserver(all);
    watching.observe(document.body);
    window.addEventListener('resize', all);
  }
  measurers.add(fn);
  fn();
  return () => measurers.delete(fn);
}

/** An element's place on the page, { top, h }, kept up to date. */
export function useMeasure(ref) {
  const m = useRef({ top: 0, h: 1 });
  useEffect(() => onLayoutChange(() => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    m.current = { top: r.top + window.scrollY, h: r.height };
  }), []); // eslint-disable-line react-hooks/exhaustive-deps
  return m;
}

export const clamp01 = (n) => Math.max(0, Math.min(1, n));

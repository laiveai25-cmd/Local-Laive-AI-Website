/* Small shared hooks. Each replaces logic that was copied in several places. */
import { startTransition, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { clamp01 } from './scroll.js';

/** [ref, inView] — flips to true the first time the element is visible, then stops watching. */
export function useInView(threshold = 0.4) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView];
}

/** A number that counts up from 0 once `started` is true. The HTML written at build time holds the real
    figure, for search engines and visitors without scripts; it drops to 0 out of sight, ready to count. */
export function useCountUp(target, started, dur = 1500) {
  const [v, setV] = useState(target);
  useEffect(() => {
    if (!started) { setV(0); return; }
    let raf; const t0 = performance.now();
    const tick = (t) => {
      const p = clamp01((t - t0) / dur);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, target, dur]);
  return v;
}

/** Live result of a CSS media query. False in the HTML written at build time; the real answer
    follows as soon as the page starts. */
export function useMedia(q) {
  const watch = useCallback((fn) => {
    const mq = window.matchMedia(q);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, [q]);
  return useSyncExternalStore(watch, () => window.matchMedia(q).matches, () => false);
}

/** The [data-hud] section currently in the middle of the screen: { i, name, total }.
    Shared by the desktop side-HUD and the mobile dock. */
export function useActiveSection() {
  const [cur, setCur] = useState({ i: 1, name: 'Hero', total: 0 });
  useEffect(() => {
    const secs = Array.from(document.querySelectorAll('[data-hud]'));
    setCur((c) => ({ ...c, total: secs.length }));
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => {
        if (e.isIntersecting) setCur({ i: secs.indexOf(e.target) + 1, name: e.target.dataset.hud, total: secs.length });
      });
    }, { rootMargin: '-46% 0px -46% 0px', threshold: 0 });
    secs.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return cur;
}

/** Behaviour shared by everything that opens over the page (menu, booking window). While it is open:
    Escape closes it, the page behind neither scrolls nor takes the keyboard, and focus starts on its
    first button. Closing puts everything back, focus included. Returns the ref for the overlay,
    which must sit next to the page's own parts (layout/PageShell.jsx). */
export function useOverlay(open, onClose) {
  const box = useRef(null);
  useEffect(() => {
    if (!open) return;
    const el = box.current, root = document.documentElement, opener = document.activeElement;
    const behind = [...el.parentElement.children].filter((c) => c !== el && !c.inert);
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable';   // keep the scroll bar's room, or the page jumps sideways
    root.style.overflow = 'hidden';
    behind.forEach((c) => { c.inert = true; });
    el.querySelector('button').focus({ preventScroll: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      root.style.overflow = '';
      root.style.scrollbarGutter = '';
      behind.forEach((c) => { c.inert = false; });
      opener?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);
  return box;
}

/** False while the page is starting up, then true: for heavy things further down the page, so they
    never hold up the first screen. */
export function useSettled() {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const go = () => startTransition(() => setSettled(true));
    if (window.requestIdleCallback) {
      const id = requestIdleCallback(go, { timeout: 1200 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(go, 200);                         // Safari has no idle callback
    return () => clearTimeout(id);
  }, []);
  return settled;
}

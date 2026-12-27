/* Small shared hooks. Each replaces logic that was copied in several places. */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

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

/** Ease a number from 0 to target once `started` is true. */
export function useCountUp(target, started, dur = 1500) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!started) return;
    let raf; const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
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

/** Overlay behaviour shared by the menu and the booking modal:
    Escape closes it and the page behind stops scrolling while it is open. */
export function useOverlay(open, onClose) {
  useEffect(() => {
    if (!open) return;
    const fn = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', fn);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', fn); document.body.style.overflow = ''; };
  }, [open, onClose]);
}

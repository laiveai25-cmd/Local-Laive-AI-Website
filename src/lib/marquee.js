/* A band that slides left for ever. The track holds its content twice; when the first copy
   has gone past, it jumps back by exactly one copy, so the join never shows. */
import { useEffect, useRef } from 'react';
import { useScrollFrame } from './scroll.js';
import { MOTION, prefersReducedMotion } from './settings.js';

/** speed: px a second. push: how much scrolling the page adds to it. Devices that ask for less motion
    get a gentler slide that scrolling does not push (the owner's choice: the logos should move for everyone).
    Returns the ref for the track and a function that holds it still, e.g. while hovered. */
export function useMarquee({ speed, push = 0 }) {
  const track = useRef(null);
  const st = useRef({ x: 0, w: 0, last: 0, held: false, seen: false, calm: false });

  useEffect(() => {
    const el = track.current, s = st.current;
    const size = new ResizeObserver(() => { s.w = el.children[el.children.length / 2].offsetLeft - el.children[0].offsetLeft; });
    const view = new IntersectionObserver(([e]) => { s.seen = e.isIntersecting; });
    s.calm = prefersReducedMotion();
    if (MOTION) { size.observe(el); view.observe(el.parentElement); }
    return () => { size.disconnect(); view.disconnect(); };
  }, []);

  useScrollFrame((y, v) => {
    const s = st.current, now = performance.now(), dt = Math.min(50, now - s.last);
    s.last = now;
    if (!s.w || !s.seen || s.held) return;
    s.x -= speed * (s.calm ? Math.min(MOTION, 0.55) : MOTION) * (dt / 1000) + (s.calm ? 0 : v * push * (dt / 16.7));
    if (s.x <= -s.w) s.x += s.w;
    if (s.x > 0) s.x -= s.w;
    track.current.style.transform = `translate3d(${s.x.toFixed(2)}px, 0, 0)`;
  });

  return [track, (held) => { st.current.held = held; }];
}

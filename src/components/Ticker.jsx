/* Kinetic ticker: a scroll-reactive marquee, or a single centred word when `solo`. */
import { useEffect, useRef } from 'react';
import { useScrollFrame } from '../lib/scroll.js';
import { MOTION, prefersReducedMotion } from '../lib/settings.js';

export function Ticker({ items, small = false, solo = false, ariaLabel }) {
  const trackRef = useRef(null);
  const rowRef = useRef(null);
  const st = useRef({ x: 0, last: 0, w: 0 });
  const reduced = useRef(prefersReducedMotion());

  useEffect(() => {
    const re = () => { if (rowRef.current) st.current.w = rowRef.current.offsetWidth; };
    re();
    const t = setTimeout(re, 700);
    window.addEventListener('resize', re);
    return () => { clearTimeout(t); window.removeEventListener('resize', re); };
  }, [items]);

  useScrollFrame((y, v) => {
    if (solo) return;
    const track = trackRef.current;
    if (!track) return;
    const s = st.current;
    const now = performance.now();
    const dt = Math.min(50, now - (s.last || now));
    s.last = now;
    const mo = reduced.current ? 0 : MOTION;
    if (!mo || !s.w) { track.style.transform = 'none'; return; }
    const vel = (small ? 0.55 : 0.9) * mo + v * 0.5;
    s.x -= vel * (dt / 16.7);
    if (s.x <= -s.w) s.x += s.w;
    if (s.x > 0) s.x -= s.w;
    const skew = small ? 0 : Math.max(-12, Math.min(12, v * 0.45));
    track.style.transform = `translate3d(${s.x.toFixed(1)}px, 0, 0) skewX(${(-skew).toFixed(2)}deg)`;
  });

  if (solo) {
    return (
      <div className="tick tick-solo" aria-label={ariaLabel}>
        <span className="tick-item solid">{items[0]}</span>
      </div>
    );
  }

  return (
    <div className={'tick' + (small ? ' tick-sm' : '')} aria-label={ariaLabel} role={ariaLabel ? 'marquee' : undefined}>
      <div className="tick-track" ref={trackRef}>
        {[0, 1].map((half) => (
          <div key={half} ref={half === 0 ? rowRef : null} aria-hidden={half === 1} style={{ display: 'flex', alignItems: 'center' }}>
            {items.map((it, k) => (
              <span key={k} className={'tick-item' + (!small && k % 4 === 0 ? ' solid' : '')}>
                {it}<i className="tick-hex" aria-hidden="true"></i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

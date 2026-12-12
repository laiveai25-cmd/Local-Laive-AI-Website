/* "Some of our clients": seamless logo marquee that pauses on hover. */
import { useEffect, useRef } from 'react';
import { FadeIn } from '../components/effects.jsx';
import { SectionLabel } from '../components/SectionLabel.jsx';
import { CLIENTS } from '../content/home.js';
import { MOTION } from '../lib/settings.js';

function ClientRow({ items }) {
  const trackRef = useRef(null);
  const stRef = useRef({ x: 0, w: 0, last: 0, paused: false });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const st = stRef.current;
    const n = items.length;
    /* Loop distance = offset from the 1st logo to the 1st logo of the duplicate half (gap included). */
    const measure = () => {
      const chips = track.children;
      if (chips.length > n) st.w = chips[n].offsetLeft - chips[0].offsetLeft;
    };
    measure();
    const t1 = setTimeout(measure, 400);
    const t2 = setTimeout(measure, 1500);
    window.addEventListener('resize', measure);
    track.querySelectorAll('img').forEach((img) => {
      if (!img.complete) img.addEventListener('load', measure, { once: true });
    });

    let raf = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - (st.last || now));
      st.last = now;
      if (!MOTION || !st.w || st.paused) return;
      st.x -= 55 * MOTION * (dt / 1000);   /* px per second */
      if (st.x <= -st.w) st.x += st.w;    /* wrap seamlessly */
      track.style.transform = `translate3d(${st.x.toFixed(2)}px,0,0)`;
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1); clearTimeout(t2);
      window.removeEventListener('resize', measure);
    };
  }, [items]);

  const pause = (v) => () => { stRef.current.paused = v; };

  return (
    <div className="cl-strip">
      <div className="cl-marquee" onMouseEnter={pause(true)} onMouseLeave={pause(false)} onTouchEnd={pause(false)}>
        <div className="cl-track" ref={trackRef}>
          {[0, 1].map((half) => items.map(([slug, name], k) => (
            <div className="cl-chip" key={`${half}-${slug}-${k}`} aria-hidden={half === 1 ? true : undefined}>
              <img src={`/assets/clients/${slug}.png`} alt={half === 0 ? name : ''} loading="lazy" />
            </div>
          )))}
        </div>
      </div>
    </div>
  );
}

export function Clients() {
  return (
    <section id="clients" data-hud="CLIENTS" data-screen-label="Clients" style={{ padding: 'var(--section-y) 0', scrollMarginTop: 70 }}>
      <div className="fs-wrap">
        <div className="sec-head" style={{ marginBottom: 44 }}>
          <FadeIn><SectionLabel>Some of Our Clients</SectionLabel></FadeIn>
          <FadeIn delay={0.08}><h2 className="sec-h2">Teams that already moved first</h2></FadeIn>
        </div>
      </div>
      <FadeIn delay={0.14}>
        <ClientRow items={CLIENTS} />
      </FadeIn>
    </section>
  );
}

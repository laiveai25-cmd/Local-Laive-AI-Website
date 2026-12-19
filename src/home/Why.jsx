/* "Why choose Laive AI": four liquid-glass cards that tilt toward the pointer. */
import { useRef } from 'react';
import { FadeIn } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { SectionLabel } from '../components/SectionLabel.jsx';
import { REASONS } from '../content/home.js';
import { MOTION } from '../lib/settings.js';

function SpotCard({ r, delay }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    if (MOTION === 0) return;
    const MAX = 9;
    el.style.setProperty('--ry', `${((px - 0.5) * 2 * MAX).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-(py - 0.5) * 2 * MAX).toFixed(2)}deg`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };
  return (
    <FadeIn delay={delay} style={{ height: '100%' }}>
      <div ref={ref} className="spot" onMouseMove={onMove} onMouseLeave={onLeave}
        data-cursor="label" data-cursor-label={r.i}>
        <div className="spot-in">
          <div className="spot-row">
            <span className="spot-ic"><Icon name={r.icon} size={22} /></span>
            <span className="spot-num">{r.i}</span>
          </div>
          <h3 className="spot-title">{r.title}</h3>
          <p className="spot-text">{r.text}</p>
        </div>
      </div>
    </FadeIn>
  );
}

export function Why() {
  return (
    <section id="why" data-hud="WHY LAIVE" data-screen-label="Why Laive" style={{ padding: 'var(--section-y) 0', scrollMarginTop: 70 }}>
      <div className="fs-wrap">
        <div className="sec-head" style={{ alignItems: 'center', textAlign: 'center', marginBottom: 52 }}>
          <FadeIn><SectionLabel>Why Choose Laive AI</SectionLabel></FadeIn>
          <FadeIn delay={0.08}>
            <h2 className="sec-h2" style={{ maxWidth: 780, margin: '0 auto' }}>
              The right AI to help you <span className="text-gradient-gold">dominate your industry</span>
            </h2>
          </FadeIn>
        </div>
        <div className="why-grid">
          {REASONS.map((r, i) => <SpotCard key={r.i} r={r} delay={i * 0.07} />)}
        </div>
      </div>
    </section>
  );
}

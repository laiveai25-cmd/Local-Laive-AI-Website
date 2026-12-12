/* "How we work": four steps lit up by a gold beam as you scroll. */
import { useRef } from 'react';
import { FadeIn } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { SectionLabel } from '../components/SectionLabel.jsx';
import { STEPS } from '../content/home.js';
import { clamp01, useMeasure, useScrollFrame } from '../lib/scroll.js';

export function Process() {
  const wrapRef = useRef(null);
  const fillRef = useRef(null);
  const stepRefs = useRef([]);
  const m = useMeasure(wrapRef);
  const onStates = useRef(STEPS.map(() => false));

  useScrollFrame((y) => {
    if (!wrapRef.current) return;
    const vh = window.innerHeight;
    const p = clamp01((y + vh * 0.72 - m.current.top) / Math.max(1, m.current.h));
    if (fillRef.current) fillRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
    STEPS.forEach((_, i) => {
      const on = p > (i + 0.35) / STEPS.length;
      if (on !== onStates.current[i]) {
        onStates.current[i] = on;
        const node = stepRefs.current[i];
        if (node) node.classList.toggle('on', on);
      }
    });
  });

  return (
    <section id="process" data-hud="PROCESS" data-screen-label="Process" style={{ padding: 'var(--section-y) 0', scrollMarginTop: 70 }}>
      <div className="fs-wrap proc-grid">
        <div className="proc-left">
          <div className="sec-head">
            <FadeIn><SectionLabel>How We Work</SectionLabel></FadeIn>
            <FadeIn delay={0.08}><h2 className="sec-h2">A clear, proven process</h2></FadeIn>
            <FadeIn delay={0.16}>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: 'var(--text-muted)', maxWidth: 420 }}>
                From first audit to continuous optimization — we carry the risk of implementation so you keep the upside.
              </p>
            </FadeIn>
          </div>
        </div>
        <div className="proc-steps" ref={wrapRef}>
          <div className="proc-beam" aria-hidden="true"><div className="proc-fill" ref={fillRef}></div></div>
          {STEPS.map((s, i) => (
            <div key={s.title} className="proc-step" ref={(el) => { stepRefs.current[i] = el; }}>
              <span className="proc-node" aria-hidden="true"></span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 8 }}>
                <span className="text-3d-copper" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(26px, 2.6vw, 36px)' }}>0{i + 1}</span>
                <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'clamp(19px, 2vw, 24px)', color: 'var(--text-strong)' }}>{s.title}</h3>
                <span style={{ marginLeft: 'auto', color: 'var(--accent)', display: 'inline-flex' }}><Icon name={s.icon} size={18} /></span>
              </div>
              <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: 'var(--text-muted)', maxWidth: 520 }}>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

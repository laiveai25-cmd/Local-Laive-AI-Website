/* "How we work": four steps lit up by a gold beam as you scroll. */
import { useRef } from 'react';
import { Icon } from '../components/Icon.jsx';
import { SectionHead } from '../components/SectionHead.jsx';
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
    <section id="process" data-hud="Process" className="sec">
      <div className="fs-wrap proc-grid">
        <div className="proc-left">
          <SectionHead label="How We Work" lead="From first audit to continuous optimization — we carry the risk of implementation so you keep the upside.">
            A clear, proven process
          </SectionHead>
        </div>
        <div className="proc-steps" ref={wrapRef}>
          <div className="proc-beam" aria-hidden="true"><div className="proc-fill" ref={fillRef}></div></div>
          {STEPS.map((s, i) => (
            <div key={s.title} className="proc-step" ref={(el) => { stepRefs.current[i] = el; }}>
              <span className="proc-node" aria-hidden="true"></span>
              <div className="proc-top">
                <span className="proc-num text-3d-copper">0{i + 1}</span>
                <h3 className="proc-title">{s.title}</h3>
                <span className="proc-ic"><Icon name={s.icon} size={18} /></span>
              </div>
              <p className="proc-text">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

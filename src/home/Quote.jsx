/* "The thesis": a manifesto whose words light up as you scroll through it. */
import { useRef } from 'react';
import { QUOTE } from '../content/home.js';
import { clamp01, useMeasure, useScrollFrame } from '../lib/scroll.js';

const WORDS = QUOTE.text.split(' ');
const HIGHLIGHT_FROM = WORDS.length - QUOTE.highlightLastWords;

export function Quote() {
  const wrapRef = useRef(null);
  const wordRefs = useRef([]);
  const citeRef = useRef(null);
  const m = useMeasure(wrapRef);
  const lastN = useRef(-1);

  useScrollFrame((y) => {
    const vh = window.innerHeight;
    const p = clamp01((y - m.current.top) / Math.max(1, m.current.h - vh));
    const n = Math.floor(p * (WORDS.length + 4));
    if (n === lastN.current) return;
    lastN.current = n;
    WORDS.forEach((_, i) => {
      const el = wordRefs.current[i];
      if (el) el.classList.toggle('on', i < n);
    });
    if (citeRef.current) citeRef.current.style.opacity = p > 0.88 ? 1 : 0;
  });

  return (
    <section className="quote-wrap" ref={wrapRef} data-hud="THE THESIS" data-screen-label="Thesis">
      <div className="quote-sticky">
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--grad-halo)', opacity: 0.55, pointerEvents: 'none' }} aria-hidden="true"></div>
        <div className="fs-wrap" style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 34 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.24em', color: 'var(--accent)' }}>THE THESIS</span>
          <p className="qw">
            {WORDS.map((w, i) => (
              <span key={i} ref={(el) => { wordRefs.current[i] = el; }}
                className={'w' + (i >= HIGHLIGHT_FROM ? ' hl' : '')}>{w}{' '}</span>
            ))}
          </p>
          <span ref={citeRef} style={{ fontFamily: 'var(--font-mono)', fontSize: 13, letterSpacing: '0.1em', color: 'var(--text-muted)', opacity: 0, transition: 'opacity 0.6s var(--ease-out)' }}>
            {QUOTE.cite}
          </span>
        </div>
      </div>
    </section>
  );
}

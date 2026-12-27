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
    <section className="quote-wrap" ref={wrapRef} data-hud="The thesis">
      <div className="quote-sticky">
        <div className="halo" aria-hidden="true"></div>
        <div className="fs-wrap quote-in">
          <span className="quote-tag">The thesis</span>
          <p className="qw">
            {WORDS.map((w, i) => (
              <span key={i} ref={(el) => { wordRefs.current[i] = el; }}
                className={'w' + (i >= HIGHLIGHT_FROM ? ' hl' : '')}>{w}{' '}</span>
            ))}
          </p>
          <span ref={citeRef} className="quote-cite">{QUOTE.cite}</span>
        </div>
      </div>
    </section>
  );
}

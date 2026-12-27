/* The opening count to 100 over a plain page. It is in the page's HTML, so it shows at once;
   visitors who ask for less motion never see it (styles/hero.css). */
import { useEffect, useState } from 'react';
import { BRAND_ASSETS, PROMISE } from '../content/site.js';
import { prefersReducedMotion } from '../lib/settings.js';

export function Preloader({ onReveal, onGone }) {
  const [n, setN] = useState(0);
  const [out, setOut] = useState(false);
  useEffect(() => {
    if (prefersReducedMotion()) {
      onReveal(); onGone();
      return;
    }
    let raf, t2, t3, t4;
    const t0 = performance.now();
    const DUR = 1350;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / DUR);
      setN(Math.round((1 - Math.pow(1 - p, 2.4)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        t2 = setTimeout(() => {
          setOut(true);
          t3 = setTimeout(onReveal, 300);
          t4 = setTimeout(onGone, 1000);
        }, 170);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={'pre' + (out ? ' pre-out' : '')} aria-hidden="true">
      <div className="pre-hex">
        <div className="pre-hex-in">
          <img src={BRAND_ASSETS.mark.src} alt="" />
        </div>
      </div>
      <div className="pre-count">{n}</div>
      <div className="pre-meta">
        LAIVEAI.COM<br />
        {PROMISE.toUpperCase()}
      </div>
    </div>
  );
}

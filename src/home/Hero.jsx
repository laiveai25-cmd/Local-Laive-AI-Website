/* The hero: headline, buttons and proof chips over the moving gold particles
   (components/ParticleField.jsx, which runs behind the whole page). */
import { useEffect, useRef } from 'react';
import { Button } from '../components/Button.jsx';
import { Magnetic } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { SectionLabel } from '../components/SectionHead.jsx';
import { HERO_CHIPS } from '../content/home.js';
import { BRAND_ASSETS } from '../content/site.js';
import { clamp01, useScrollFrame } from '../lib/scroll.js';
import { MOTION } from '../lib/settings.js';

export function Hero({ introDone, onBook }) {
  const contentRef = useRef(null);
  const markRef = useRef(null);
  const ptr = useRef({ tx: 0, ty: 0, x: 0, y: 0 });
  const lastMark = useRef({ m: '', c: '', o: '' });
  const t0Ref = useRef(performance.now());

  useEffect(() => {
    const fn = (e) => {
      ptr.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ptr.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', fn, { passive: true });
    return () => window.removeEventListener('pointermove', fn);
  }, []);

  /* Parallax: copy drifts up and fades as you scroll; the 3D mark floats and follows the pointer. */
  useScrollFrame((y) => {
    const vh = window.innerHeight;
    if (y > vh * 1.3) return;
    if (contentRef.current) {
      const c = MOTION ? `translate3d(0, ${(-y * 0.16).toFixed(1)}px, 0)` : 'none';
      const o = clamp01(1 - y / (vh * 0.9)).toFixed(3);
      if (c !== lastMark.current.c) { contentRef.current.style.transform = c; lastMark.current.c = c; }
      if (o !== lastMark.current.o) { contentRef.current.style.opacity = o; lastMark.current.o = o; }
    }
    const p = ptr.current;
    p.x += (p.tx - p.x) * 0.05;
    p.y += (p.ty - p.y) * 0.05;
    if (Math.abs(p.tx - p.x) < 0.002) p.x = p.tx;
    if (Math.abs(p.ty - p.y) < 0.002) p.y = p.ty;
    if (markRef.current) {
      let m;
      if (!MOTION) {
        m = 'none';
      } else {
        const el = (performance.now() - t0Ref.current) / 1000;
        const flo = Math.sin(el * (Math.PI * 2 / 8)) * 9 + 1;
        m = `translate3d(${(p.x * 22).toFixed(1)}px, ${((y * 0.22) + flo + (p.y * 16)).toFixed(1)}px, 0)`;
      }
      if (m !== lastMark.current.m) { markRef.current.style.transform = m; lastMark.current.m = m; }
    }
  });

  return (
    <section id="top" className={'hero' + (introDone ? ' hero-on' : '')} data-hud="Hero">
      <div className="halo" aria-hidden="true"></div>
      <div className="hero-mark-pos" ref={markRef} aria-hidden="true">
        <div className="hero-mark-enter">
          <img {...BRAND_ASSETS.hero} sizes="(max-width: 940px) 46vw, min(42vw, 620px)" alt="" fetchPriority="high" decoding="async" />
        </div>
      </div>
      <div className="fs-wrap hero-wrap">
        <div ref={contentRef} className="hero-copy">
          <h1 className="hero-h1">
            <span className="ht-line"><span className="ht-w text-gradient-gold" style={{ '--d': '0.05s' }}>More revenue.</span></span>
            <span className="ht-line"><span className="ht-w txt-stroke-gold" style={{ '--d': '0.16s' }}>Less time.</span></span>
            <span className="ht-line"><span className="ht-w" style={{ '--d': '0.27s' }}>Fewer errors.</span></span>
          </h1>
          <div className="hero-fadein" style={{ '--d': '0.48s' }}>
            <SectionLabel><span>We are an <span className="nobreak">AI-Native</span> IT Advisory &amp; Implementation Firm</span></SectionLabel>
          </div>
          <div className="hero-fadein hero-lead" style={{ '--d': '0.6s' }}>
            <p>
              We design and deploy bespoke AI agents, Applications and Automations that plug into your real operations.
              Growth as a Service — nothing less.
            </p>
          </div>
          <div className="hero-fadein hero-row" style={{ '--d': '0.72s' }}>
            <Magnetic>
              <Button size="lg" onClick={onBook} iconRight={<Icon name="arrow-right" size={18} />}>Book a demo</Button>
            </Magnetic>
            <Button size="lg" variant="glass" as="a" href="#services">See what we do</Button>
          </div>
          <div className="hero-fadein hero-row hero-chips" style={{ '--d': '0.84s' }}>
            {HERO_CHIPS.map(([v, l]) => (
              <span key={l} className="stat-chip"><i className="hex-dot" aria-hidden="true"></i><b>{v}</b>{l}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="hero-meta hero-meta-l hero-fadein" style={{ '--d': '1s' }}>9.07°N&nbsp;&nbsp;7.40°E — ABUJA · NG</div>
      <div className="hero-meta hero-meta-r hero-fadein" style={{ '--d': '1s' }}>GROWTH AS A SERVICE</div>
      <div className="hero-scrollhint hero-fadein" style={{ '--d': '1.1s' }} aria-hidden="true">
        <span>SCROLL</span>
        <span className="line"></span>
      </div>
    </section>
  );
}

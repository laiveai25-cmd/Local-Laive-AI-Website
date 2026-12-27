/* The hero: headline, buttons and proof chips over the moving gold particles
   (components/ParticleField.jsx, which runs behind the whole page).
   The words and buttons are there from the first paint; the mark and the small print come in
   around them with CSS alone, so nothing here waits for a script. */
import { useEffect, useRef } from 'react';
import { Button } from '../components/Button.jsx';
import { Magnetic } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { KeepWhole } from '../components/RichText.jsx';
import { SectionLabel } from '../components/SectionHead.jsx';
import { HERO } from '../content/home.js';
import { BRAND_ASSETS, TAGLINE } from '../content/site.js';
import { BookButton } from '../layout/BookLink.jsx';
import { clamp01, useScrollFrame } from '../lib/scroll.js';
import { MOTION } from '../lib/settings.js';

const LOOKS = ['text-gradient-gold', 'txt-stroke-gold', ''];      // one per line of the headline
const FLOAT = { px: 9, seconds: 8 };                              // how far and how slowly the mark bobs

/** Write a style only when it has changed. */
function put(el, name, value) {
  if (el.style[name] !== value) el.style[name] = value;
}

export function Hero() {
  const copy = useRef(null), mark = useRef(null);
  const ptr = useRef({ tx: 0, ty: 0, x: 0, y: 0 });
  const started = useRef(0);

  useEffect(() => {
    started.current = performance.now();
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
    put(copy.current, 'opacity', String(+clamp01(1 - y / (vh * 0.9)).toFixed(3)));
    if (!MOTION) return;
    put(copy.current, 'transform', `translate3d(0px, ${+(-y * 0.16).toFixed(1)}px, 0px)`);
    const p = ptr.current;
    p.x += (p.tx - p.x) * 0.05;
    p.y += (p.ty - p.y) * 0.05;
    const bob = Math.sin(((performance.now() - started.current) / 1000) * ((Math.PI * 2) / FLOAT.seconds)) * FLOAT.px + 1;
    put(mark.current, 'transform', `translate3d(${+(p.x * 22).toFixed(1)}px, ${+(y * 0.22 + bob + p.y * 16).toFixed(1)}px, 0px)`);
  });

  return (
    <section id="top" className="hero" data-hud="Hero">
      <div className="halo" aria-hidden="true"></div>
      <div className="hero-mark-pos" ref={mark} aria-hidden="true">
        <div className="hero-mark-enter">
          <img {...BRAND_ASSETS.hero} sizes="(max-width: 940px) 46vw, min(42vw, 620px)" alt="" decoding="async" data-reveal="mark" />
        </div>
      </div>
      <div className="fs-wrap hero-wrap">
        <div ref={copy} className="hero-copy">
          <h1 className="hero-h1">
            {HERO.promises.map((line, i) => <span key={line} className="ht-line"><span className={`ht-w ${LOOKS[i]}`}>{line}</span>{' '}</span>)}
          </h1>
          <div><SectionLabel><span><KeepWhole>{HERO.who}</KeepWhole></span></SectionLabel></div>
          <div className="hero-lead">{HERO.lead.map((text) => <p key={text}>{text}</p>)}</div>
          <div className="hero-row">
            <Magnetic><BookButton size="lg" iconRight={<Icon name="arrow-right" size={18} />} /></Magnetic>
            <Button size="lg" variant="glass" as="a" href="#services">{HERO.more}</Button>
          </div>
          <div className="hero-late hero-row hero-chips" style={{ '--d': '0.15s' }}>
            {HERO.chips.map(([value, label]) => (
              <span key={label} className="stat-chip"><i className="hex-dot" aria-hidden="true"></i><b>{value}</b>{label}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="hero-meta hero-meta-l hero-late" style={{ '--d': '0.35s' }}>{HERO.place}</div>
      <div className="hero-meta hero-meta-r hero-late" style={{ '--d': '0.35s' }}>{TAGLINE.toUpperCase()}</div>
      <div className="hero-scrollhint hero-late" style={{ '--d': '0.45s' }} aria-hidden="true">
        <span>SCROLL</span>
        <span className="line"></span>
      </div>
    </section>
  );
}

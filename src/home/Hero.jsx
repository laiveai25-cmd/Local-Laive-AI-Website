/* Opening sequence: preloader, hero section and its gold particle flow-field. */
import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/Button.jsx';
import { Magnetic } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { SectionLabel } from '../components/SectionLabel.jsx';
import { HERO_CHIPS } from '../content/home.js';
import { BRAND_ASSETS } from '../content/site.js';
import { clamp01, useScrollFrame } from '../lib/scroll.js';
import { MOTION, prefersReducedMotion } from '../lib/settings.js';

/* ================= PRELOADER ================= */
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
          <img src={BRAND_ASSETS.mark} alt="" style={{ width: 62, display: 'block' }} />
        </div>
      </div>
      <div className="pre-count">{n}</div>
      <div className="pre-meta">
        LAIVEAI.COM<br />
        BUILT TO HELP YOU LEAD
      </div>
    </div>
  );
}

/* ================= HERO FLOW FIELD =================
   Gold particle streams driven by a layered-sine flow field; the pointer repels
   particles. Trails via destination-out fade; additive strokes. Reduced-motion
   users still get a gentle drift (all entrance animation is off for them via CSS). */
function HeroCanvas({ density = 5, speed = 1 }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const mo = speed === 0 ? 0 : (prefersReducedMotion() ? Math.min(speed, 0.55) : speed);
    let W = 0, H = 0, raf = 0, t = 0, visible = true, alive = true;
    let parts = [];
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const PAL = ['247,214,74', '232,179,23', '232,179,23', '217,148,74', '176,106,46'];
    const rand = (a, b) => a + Math.random() * (b - a);
    const spawn = () => {
      const p = {
        x: rand(0, W), y: rand(0, H), px: 0, py: 0,
        sp: rand(0.35, 1.6),
        c: PAL[(Math.random() * PAL.length) | 0],
        a: rand(0.14, 0.6),
        w: rand(0.6, 1.6),
        life: rand(160, 560),
      };
      p.px = p.x; p.py = p.y;
      return p;
    };
    const resize = () => {
      W = cv.offsetWidth; H = cv.offsetHeight;
      const DPR = Math.min(window.devicePixelRatio || 1, 1.6);
      cv.width = Math.max(1, W * DPR); cv.height = Math.max(1, H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const n = Math.min(850, Math.round((W * H) / 6200 * (density / 5)));
      parts = Array.from({ length: n }, spawn);
      ctx.clearRect(0, 0, W, H);
    };
    const field = (x, y) =>
      Math.sin(x * 0.0012 + t * 0.00022) * 1.9 +
      Math.cos(y * 0.0014 - t * 0.00017) * 1.7 +
      Math.sin((x + y) * 0.0005 + t * 0.0001) * 1.1;
    const step = (dt) => {
      t += dt;
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.075)';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      const k = (dt / 16.7) * (mo || 1);
      for (const p of parts) {
        const ang = field(p.x, p.y);
        let vx = Math.cos(ang) * p.sp;
        let vy = Math.sin(ang) * p.sp * 0.85;
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 24025) {
          const d = Math.sqrt(d2) || 1;
          const f = ((155 - d) / 155) * 2.8;
          vx += (dx / d) * f; vy += (dy / d) * f;
        }
        p.px = p.x; p.py = p.y;
        p.x += vx * k; p.y += vy * k;
        if (--p.life < 0 || p.x < -24 || p.x > W + 24 || p.y < -24 || p.y > H + 24) {
          Object.assign(p, spawn());
          continue;
        }
        ctx.strokeStyle = `rgba(${p.c},${p.a})`;
        ctx.lineWidth = p.w;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    };

    resize();
    for (let i = 0; i < 70; i++) step(16.7); /* warm-up so the field isn't empty on first paint */
    if (mo !== 0) {
      let last = performance.now();
      const loop = (now) => {
        if (!alive) return;
        raf = requestAnimationFrame(loop);
        const dt = Math.min(50, now - last);
        last = now;
        if (!visible || document.hidden) return;
        step(dt * mo);
      };
      raf = requestAnimationFrame(loop);
    }

    const onMove = (e) => {
      const r = cv.getBoundingClientRect();
      mouse.tx = e.clientX - r.left;
      mouse.ty = e.clientY - r.top;
    };
    const onLeave = () => { mouse.tx = -9999; mouse.ty = -9999; };
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
    io.observe(cv);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', resize);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, [density, speed]);
  return <canvas ref={ref} className="hero-canvas" aria-hidden="true"></canvas>;
}

/* ================= HERO ================= */
export function Hero({ introDone, onBook, particles, speed }) {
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
    <section id="top" className={'hero' + (introDone ? ' hero-on' : '')} data-hud="HERO" data-screen-label="Hero">
      <HeroCanvas density={particles} speed={speed} />
      <div className="hero-halo" aria-hidden="true"></div>
      <div className="hero-mark-pos" ref={markRef} aria-hidden="true">
        <div className="hero-mark-enter">
          {/* 1240px-wide copy (543 KB) */}
          <img src={BRAND_ASSETS.heroMark} alt="" fetchpriority="high" decoding="async" />
        </div>
      </div>
      <div className="fs-wrap" style={{ position: 'relative', width: '100%', boxSizing: 'border-box' }}>
        <div ref={contentRef} style={{ maxWidth: 1040, display: 'flex', flexDirection: 'column', gap: 30, willChange: 'transform' }}>
          <div className="hero-fadein" style={{ '--d': '0.02s' }}>
            <SectionLabel style={{ fontSize: 15 }}>AI-Native IT Advisory &amp; Implementation</SectionLabel>
          </div>
          <h1 className="hero-h1">
            <span className="ht-line"><span className="ht-w text-gradient-gold" style={{ '--d': '0.05s' }}>More revenue.</span></span>
            <span className="ht-line"><span className="ht-w txt-stroke-gold" style={{ '--d': '0.16s' }}>Less time.</span></span>
            <span className="ht-line"><span className="ht-w" style={{ '--d': '0.27s' }}>Fewer errors.</span></span>
          </h1>
          <div className="hero-fadein" style={{ '--d': '0.6s', maxWidth: 580 }}>
            <p style={{ margin: 0, fontSize: 'clamp(16px, 1.6vw, 19px)', lineHeight: 1.65, color: 'var(--text-muted)' }}>
              We design and deploy bespoke AI agents, Applications and Automations that plug into your real operations.
              Outcome as a Service — nothing less.
            </p>
          </div>
          <div className="hero-fadein" style={{ '--d': '0.72s', display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <Magnetic>
              <Button size="lg" onClick={onBook} iconRight={<Icon name="arrow-right" size={18} />}>Book a demo</Button>
            </Magnetic>
            <Button size="lg" variant="glass" as="a" href="#products">Explore the products</Button>
          </div>
          <div className="hero-fadein" style={{ '--d': '0.84s', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {HERO_CHIPS.map(([v, l]) => (
              <span key={l} className="stat-chip"><i className="hexd" aria-hidden="true"></i><b>{v}</b>{l}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="hero-meta hero-fadein" style={{ '--d': '1s', left: 'clamp(22px, 4.5vw, 64px)' }}>10.51°N&nbsp;&nbsp;7.42°E — KADUNA · NG</div>
      <div className="hero-meta hero-fadein" style={{ '--d': '1s', right: 'clamp(22px, 4.5vw, 64px)' }}>OUTCOME AS A SERVICE</div>
      <div className="hero-scrollhint hero-fadein" style={{ '--d': '1.1s' }} aria-hidden="true">
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, letterSpacing: '0.3em', color: 'var(--text-subtle)' }}>SCROLL</span>
        <span className="line"></span>
      </div>
      <div className="hero-fade-btm" aria-hidden="true"></div>
    </section>
  );
}

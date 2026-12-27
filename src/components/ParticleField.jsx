/* Gold particle streams behind the whole page: one canvas that stays in place while the
   sections slide over it. Full strength behind the hero; below it, fewer, slower and faint
   (SETTINGS.field in lib/settings.js), and fainter still behind the services animation.

   The streams follow a layered-sine flow field and the pointer pushes them aside. Trails
   fade by erasing a little of the canvas each time. Visitors who ask for less motion get the
   same slow drift behind every section. */
import { useEffect, useRef } from 'react';
import { useSettled } from '../lib/hooks.js';
import { clamp01, useMeasure, useScrollFrame } from '../lib/scroll.js';
import { MOTION, SETTINGS, onPhone, prefersReducedMotion } from '../lib/settings.js';
import { getTheme, useTheme } from '../lib/theme.js';

/* How the field behaves below the hero, in each theme. */
const REST = { dark: SETTINGS.field, light: { ...SETTINGS.field, ...SETTINGS.field.light } };
const mix = (a, b, t) => a + (b - a) * t;
const ease = (x) => x * x * (3 - 2 * x);

/* On dark the strokes add light; on paper they are ink, so the golds are deeper. */
const DARK = ['247,214,74', '232,179,23', '232,179,23', '217,148,74', '176,106,46'];
const PAPER = ['206,156,18', '184,134,11', '174,131,15', '176,106,46', '134,101,14'];
/* Below the hero on paper: deeper inks, slightly wider strokes and longer trails. */
const PAPER_REST = { colours: ['186,132,6', '168,118,4', '150,104,4', '178,96,30', '132,92,4'], width: 1.3, trail: 0.948 };
const TRAIL = 0.925;          // how much of a trail is left after each 60th of a second

export function ParticleField() {
  const ref = useRef(null), services = useRef(null);
  const calm = useRef(0);       // 0 behind the hero, 1 below it
  const light = useTheme() === 'light', settled = useSettled();

  useEffect(() => { services.current = document.getElementById('services'); }, []);
  const svc = useMeasure(services);
  const shown = useRef(-1);
  useScrollFrame((y) => {
    const vh = window.innerHeight;
    calm.current = ease(clamp01(y / (vh * 0.85)));
    const { top, h } = svc.current;
    const inside = ease(clamp01((y + vh * 0.6 - top) / (vh * 0.5)) * clamp01((top + h - y - vh * 0.4) / (vh * 0.5)));
    const rest = REST[getTheme()], opacity = mix(1, mix(rest.strength, rest.strengthInServices, inside), calm.current);
    if (Math.abs(opacity - shown.current) > 0.002) { shown.current = opacity; ref.current.style.opacity = opacity.toFixed(3); }
  });

  useEffect(() => {
    if (!settled) return;       // the headline first, the gold after it
    const cv = ref.current, ctx = cv.getContext('2d');
    cv.classList.add('field-on');
    const lite = onPhone();     // phones: fewer strokes on a smaller canvas, drawn every other frame
    const gentle = prefersReducedMotion(), rest = REST[light ? 'light' : 'dark'];
    const mo = gentle ? Math.min(MOTION, 0.55) : MOTION;
    const pace = gentle ? 1 : rest.speed;      // already slow, so no slower below the hero
    const colours = light ? PAPER : DARK;
    let W = 0, H = 0, raf = 0, t = 0, parts = [];
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = (list) => list[(Math.random() * list.length) | 0];
    const spawn = () => ({
      x: rand(0, W), y: rand(0, H),
      sp: rand(0.35, 1.6), a: rand(0.14, 0.6), w: rand(0.6, 1.6), life: rand(160, 560),
      c: pick(colours), deep: light ? pick(PAPER_REST.colours) : '',
    });
    const resize = () => {
      if (cv.offsetWidth === W && cv.offsetHeight === H) return;
      W = cv.offsetWidth; H = cv.offsetHeight;
      const DPR = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.6);
      cv.width = Math.max(1, W * DPR); cv.height = Math.max(1, H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const n = Math.min(850, Math.round((W * H) / (lite ? 7600 : 6200) * (SETTINGS.particles / 5)));
      parts = Array.from({ length: n }, spawn);
      for (let i = 0; i < 70; i++) step(1, 0);     // so the field is never empty
    };
    const angle = (x, y) =>
      Math.sin(x * 0.0012 + t * 0.00022) * 1.9 +
      Math.cos(y * 0.0014 - t * 0.00017) * 1.7 +
      Math.sin((x + y) * 0.0005 + t * 0.0001) * 1.1;

    /** Move and draw. frames: how many 60ths of a second have passed; c: 0 hero, 1 below it. */
    function step(frames, c) {
      const k = frames * mix(1, pace, c), push = 2.8 * mix(1, rest.pointer, c);
      const count = Math.round(parts.length * mix(1, rest.amount, c));
      const width = light ? mix(1, PAPER_REST.width, c) : 1, trail = light ? mix(TRAIL, PAPER_REST.trail, c) : TRAIL;
      t += k * 16.7;
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0,0,0,${(1 - trail ** k).toFixed(4)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
      for (let i = 0; i < count; i++) {
        const p = parts[i], ang = angle(p.x, p.y);
        let vx = Math.cos(ang) * p.sp, vy = Math.sin(ang) * p.sp * 0.85;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 24025) {
          const d = Math.sqrt(d2) || 1, f = ((155 - d) / 155) * push;
          vx += (dx / d) * f; vy += (dy / d) * f;
        }
        const { x, y } = p;
        p.x += vx * k; p.y += vy * k; p.life -= k;
        if (p.life < 0 || p.x < -24 || p.x > W + 24 || p.y < -24 || p.y > H + 24) { Object.assign(p, spawn()); continue; }
        const edge = Math.min(1, (H - y) / (H * 0.22));     // fades out toward the bottom of the screen
        if (edge <= 0) continue;
        ctx.strokeStyle = `rgba(${(c > 0.5 && p.deep) || p.c},${(p.a * edge).toFixed(3)})`;
        ctx.lineWidth = p.w * width;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
    }

    resize();
    if (mo) {
      let last = performance.now(), n = 0;
      const loop = (now) => {
        raf = requestAnimationFrame(loop);
        const c = calm.current;
        if (document.hidden) { last = now; return; }
        if (++n % ((lite ? 2 : 1) + (c > 0.6 ? 1 : 0))) return;   // slow, faint streaks need fewer frames
        const frames = Math.min(60, now - last) / 16.7;
        last = now;
        step(frames * mo, c);
      };
      raf = requestAnimationFrame(loop);
    }

    const onMove = (e) => { mouse.tx = e.clientX; mouse.ty = e.clientY; };
    const onLeave = () => { mouse.tx = -9999; mouse.ty = -9999; };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, [light, settled]);
  return <canvas ref={ref} className="field" aria-hidden="true"></canvas>;
}

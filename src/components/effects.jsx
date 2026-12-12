/* Visual effects shared across pages: reveal-on-scroll, magnetic hover, text
   scramble, custom cursor, scroll progress line, side HUD and film grain. */
import { useCallback, useEffect, useRef } from 'react';
import { useActiveSection, useInView } from '../lib/hooks.js';
import { clamp01, useScrollFrame } from '../lib/scroll.js';
import { prefersReducedMotion } from '../lib/settings.js';

/** Fade + rise into view the first time it scrolls on screen. */
export function FadeIn({ as = 'div', delay = 0, style, className = '', children, ...rest }) {
  const [ref, on] = useInView(0.16);
  const Tag = as;
  return (
    <Tag ref={ref} className={`fv ${on ? 'fv-on' : ''} ${className}`}
      style={{ '--d': `${delay}s`, ...style }} {...rest}>{children}</Tag>
  );
}

/** Children drift toward the pointer (desktop only). */
export function Magnetic({ strength = 0.32, children, className = '', style, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(pointer: coarse)').matches) return;
    let raf = null, tx = 0, ty = 0, cx = 0, cy = 0;
    const loop = () => {
      cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) raf = requestAnimationFrame(loop);
      else raf = null;
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const mx = e.clientX - (r.left + r.width / 2);
      const my = e.clientY - (r.top + r.height / 2);
      const range = Math.max(r.width, r.height) * 1.15;
      if (Math.hypot(mx, my) < range) { tx = mx * strength; ty = my * strength; }
      else { tx = 0; ty = 0; }
      if (!raf) loop();
    };
    const leave = () => { tx = 0; ty = 0; if (!raf) loop(); };
    window.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    return () => { window.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); if (raf) cancelAnimationFrame(raf); };
  }, [strength]);
  return <div ref={ref} className={`fs-mag ${className}`} style={style} {...rest}>{children}</div>;
}

/** Text that scrambles in on hover. */
export function Scramble({ text, className = '', style, ...rest }) {
  const ref = useRef(null);
  const run = useCallback(() => {
    const el = ref.current;
    if (!el || el._busy || prefersReducedMotion()) return;
    el._busy = true;
    const CH = 'X#/<>+*-01';
    let f = 0;
    const total = Math.max(8, text.length * 1.8);
    const iv = setInterval(() => {
      f++;
      const reveal = Math.floor((f / total) * text.length);
      el.textContent = text.split('').map((c, i) =>
        c === ' ' ? ' ' : (i < reveal ? c : CH[(Math.random() * CH.length) | 0])
      ).join('');
      if (f >= total) { clearInterval(iv); el.textContent = text; el._busy = false; }
    }, 26);
  }, [text]);
  return <span ref={ref} className={className} style={style} onMouseEnter={run} {...rest}>{text}</span>;
}

/** Gold dot + ring cursor for mouse users; ring grows over links and labelled cards. */
export function Cursor({ enabled = true }) {
  const dotRef = useRef(null), ringRef = useRef(null), labRef = useRef(null);
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const dot = dotRef.current, ring = ringRef.current, lab = labRef.current;
    if (!enabled || !fine || !dot || !ring) return;
    document.documentElement.classList.add('fs-cursor-on');
    let mx = -100, my = -100, rx = -100, ry = -100, pressed = false, raf = 0, shown = false;
    const onMove = (e) => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; dot.style.opacity = 1; ring.style.opacity = 1; }
      const t = e.target;
      let mode = 'base', text = '';
      if (t && t.closest) {
        const interactive = t.closest('a, button, [role="button"], input, textarea, select, label');
        const tagged = t.closest('[data-cursor]');
        if (interactive) {
          mode = interactive.matches('input, textarea, select') ? 'text' : 'link';
        } else if (tagged) {
          mode = tagged.dataset.cursor || 'label';
          text = tagged.dataset.cursorLabel || '';
        }
      }
      ring.dataset.mode = mode;
      if (lab) lab.textContent = text;
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      rx += (mx - rx) * 0.17; ry += (my - ry) * 0.17;
      const s = pressed ? 0.82 : 1;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%) scale(${s})`;
    };
    const down = () => { pressed = true; };
    const up = () => { pressed = false; };
    const out = (e) => { if (!e.relatedTarget) { dot.style.opacity = 0; ring.style.opacity = 0; shown = false; } };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('pointerout', out);
    raf = requestAnimationFrame(loop);
    return () => {
      document.documentElement.classList.remove('fs-cursor-on');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerout', out);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);
  if (!enabled) return null;
  return (
    <>
      <div ref={ringRef} className="cur-ring" aria-hidden="true"><span ref={labRef} className="cur-label"></span></div>
      <div ref={dotRef} className="cur-dot" aria-hidden="true"></div>
    </>
  );
}

/** Gold hairline across the top showing how far down the page you are. */
export function ScrollProgress() {
  const ref = useRef(null);
  const dims = useRef({ max: 1 });
  useEffect(() => {
    const re = () => { dims.current.max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); };
    re();
    const t = setTimeout(re, 600);
    window.addEventListener('resize', re);
    window.addEventListener('load', re);
    return () => { clearTimeout(t); window.removeEventListener('resize', re); window.removeEventListener('load', re); };
  }, []);
  useScrollFrame((y, v, raw) => {
    if (ref.current) ref.current.style.transform = `scaleX(${clamp01(raw / dims.current.max).toFixed(4)})`;
  });
  return <div ref={ref} className="fs-progress" aria-hidden="true"></div>;
}

/** Desktop side readout of the current section (hidden under 1180px). */
export function SectionHud() {
  const cur = useActiveSection();
  const pad = (n) => String(n).padStart(2, '0');
  return (
    <div className="fs-hud" aria-hidden="true">
      <span className="hud-cur">{pad(cur.i)}</span>
      <span className="hud-line"></span>
      <span>{pad(cur.total)}</span>
      <span className="hud-name">{cur.name}</span>
    </div>
  );
}

export function Grain({ enabled = true }) {
  if (!enabled) return null;
  return <div className="fs-grain" aria-hidden="true"></div>;
}

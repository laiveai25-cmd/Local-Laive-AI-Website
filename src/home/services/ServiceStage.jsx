/* The picture beside the services copy, drawn in SVG and driven by scroll.

   Story: the business as one hexagonal block with loose work around it (a WhatsApp
   thread, a month-end spreadsheet, the same record typed three times, a paper approval).
   As you scroll, the block opens into three plates (Sell more / Run leaner / Stay in
   control), each piece of loose work drops into the plate that takes it over, and that
   plate lights up. At the end the plates close up and one gold line, the AI service,
   drops through all three, and the loose work comes back out of the layers solved.

   `stage.current.draw(u)` places everything for a moment u on the timeline (stage-map.js).
   It sets attributes directly, so React does not re-render while you scroll. */
import { memo, useEffect, useImperativeHandle, useRef } from 'react';
import { ICON_PATHS } from '../../components/icon-paths.js';
import { SERVICES } from '../../content/home.js';
import { clamp01 } from '../../lib/scroll.js';
import { AI_ART } from './AiScenes.jsx';
import { LOOSE_ART } from './LooseScenes.jsx';
import { AI_CARDS, CLOSED, CX, JOBS, LINKED, LOOSE, OPEN, RX, RY, SPOTS, T, WALL } from './stage-map.js';

const top = `M0 ${-RY} L${RX} ${-RY / 2} V${RY / 2} L0 ${RY} L${-RX} ${RY / 2} V${-RY / 2} Z`;
const wallL = `M${-RX} ${RY / 2} L0 ${RY} V${RY + WALL} L${-RX} ${RY / 2 + WALL} Z`;
const wallR = `M${RX} ${RY / 2} L0 ${RY} V${RY + WALL} L${RX} ${RY / 2 + WALL} Z`;
const LEAN = (Math.atan((RY / 2) / RX) * 180) / Math.PI;
const HEX = 'M0 -25 L22 -14 V14 L0 25 L-22 14 V-14 Z';
const STARTS = [T.sell, T.run, T.control];

const ease = (x) => x * x * (3 - 2 * x);
const seg = (u, a, b) => ease(clamp01((u - a) / (b - a)));      // 0 before a, 1 after b, eased between
const mix = (a, b, t) => a + (b - a) * t;

/* Only touch the page when a value has really changed: most parts rest most of the time. */
function set(el, name, value) {
  const was = (el.drawn ??= {});
  if (was[name] === value) return;
  was[name] = value;
  el.setAttribute(name, value);
}
const fade = (el, o) => set(el, 'opacity', o.toFixed(3));
const place = (el, x, y, size = 1, turn = 0) => set(el, 'transform',
  `translate(${x.toFixed(1)} ${y.toFixed(1)})${turn ? ` rotate(${turn.toFixed(2)})` : ''}${size === 1 ? '' : ` scale(${size.toFixed(3)})`}`);

function drawPlates(parts, u, ys, open, link) {
  STARTS.forEach((start, i) => {
    const lit = seg(u, start + 14, start + 34);
    /* The AI's line of light wakes each layer as it passes; then the layer with the scene on
       show stays bright, and at the end all three do. */
    const wake = seg(u, T.ai + 12 + i * 11, T.ai + 26 + i * 11);
    const waiting = seg(u, T.answers - 6, T.answers + 14)
      - (seg(u, JOBS[i] - 6, JOBS[i] + 14) - seg(u, JOBS[i + 1] - 6, JOBS[i + 1] + 14)) - seg(u, T.all - 6, T.all + 14);
    const resting = Math.max(i < 2 ? seg(u, STARTS[i + 1] - 4, STARTS[i + 1] + 20) * (1 - wake) : 0, clamp01(waiting) * 0.8);
    const bright = lit * (1 - resting), glow = lit * (1 - 0.62 * resting);
    place(parts.plate[i], CX, ys[i] - 8 * bright * (1 - link));
    fade(parts.name[i], (i ? seg(u, start - 16, start + 10) : open) * (1 - bright));
    fade(parts.litName[i], bright);
    fade(parts.lit[i], glow);
    fade(parts.glow[i], glow * 0.9);
    const hit = u < T.ai ? seg(u, start + 8, start + 34) : wake;   // a ring spreads as the work lands, and again as the light passes
    set(parts.ring[i], 'transform', `scale(${(1 + 0.3 * hit).toFixed(3)})`);
    fade(parts.ring[i], Math.sin(hit * Math.PI) * 0.9);
    if (i < 2) fade(parts.flow[i], seg(u, STARTS[i + 1] + 22, STARTS[i + 1] + 42));
    SPOTS.forEach(([x, y], k) => {
      const el = parts.token[i * 3 + k], pop = seg(u, start + 20 + k * 7, start + 40 + k * 7);
      place(el, x, y - 8 - 20 * pop, 0.4 + 0.6 * pop);
      fade(el, pop * (1 - 0.35 * resting));
    });
  });
}

function drawLoose(parts, u, ys, open) {
  LOOSE.forEach(({ key, plate, from, open: to, tilt, leaves }) => {
    const go = seg(u, leaves, leaves + 32), el = parts.loose[key];
    const x = mix(from[0], to[0], open), y = mix(from[1], to[1], open);
    place(el, mix(x, CX, go), mix(y, ys[plate] - 6, go) - Math.sin(go * Math.PI) * 46, mix(1, 0.2, go), tilt * (1 - go));
    fade(el, 1 - seg(go, 0.72, 1));
    set(el, 'display', go === 1 ? 'none' : 'inline');          // absorbed: nothing left to animate
  });
}

function drawAi(parts, u, ys, roomy) {
  AI_CARDS.forEach((c) => {
    const el = parts.card[c.key], wire = parts.wire[c.key], start = JOBS[c.job], next = JOBS[c.job + 1];
    const out = seg(u, start - 4, start + 20);                // rises out of its layer
    const back = seg(u, next - 8, next + 14);                 // steps aside for the next scene
    const dim = back * (1 - seg(u, T.all - 6, T.all + 14));
    const { show, dock } = roomy ? c.wide : c;
    const [tx, ty, size] = show.map((v, n) => mix(v, dock[n], back));
    const x = mix(CX + c.side * 70, tx, out), y = mix(ys[c.plate], ty, out) - Math.sin(out * Math.PI) * 34;
    place(el, x, y, mix(0.2, size, out));
    fade(el, seg(out, 0, 0.35));
    el.style.setProperty('--dim', dim.toFixed(2));
    el.classList.toggle('run', u > start - 2);                // each scene plays from its beginning
    set(wire, 'd', `M${CX + c.side * 96} ${ys[c.plate].toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)}`);
    fade(wire, seg(out, 0.5, 1) * (1 - 0.6 * dim));
  });
}

/* One line down through the stack: a piece above each plate, hidden behind the plate over it. */
function drawBeam(parts, u, ys) {
  const run = seg(u, T.ai + 6, T.ai + 48);
  parts.beam.forEach((el, i) => {
    const to = i > 0 ? ys[i - 1] + RY : 4;
    set(el, 'y', to.toFixed(1));
    set(el, 'height', Math.max(0, (ys[i] - to) * clamp01(run * 3 - i)).toFixed(1));
  });
}

/** still: false = follows the scroll; true = the opened block at rest; "ai" = the AI chapter at rest. */
export const ServiceStage = memo(function ServiceStage({ ref, still = false }) {
  const svg = useRef(null), last = useRef(-1), roomy = useRef(false);
  const parts = useRef({ plate: [], lit: [], glow: [], ring: [], flow: [], name: [], litName: [], token: [], beam: [], loose: {}, card: {}, wire: {} });
  const keep = (kind, key) => (el) => { parts.current[kind][key] = el; };

  const draw = (u) => {
    if (Math.abs(u - last.current) < 0.02) return;
    last.current = u;
    const open = seg(u, T.sell - 26, T.sell + 22), link = seg(u, T.ai, T.ai + 30);
    const ys = STARTS.map((_, i) => mix(mix(CLOSED[i], OPEN[i], open), LINKED[i], link));
    drawPlates(parts.current, u, ys, open, link);
    if (!still) drawLoose(parts.current, u, ys, open);
    if (still !== true) drawAi(parts.current, u, ys, roomy.current);
    drawBeam(parts.current, u, ys);
  };

  useImperativeHandle(ref, () => ({ draw }));
  useEffect(() => {
    /* phones show the stage small with space at its sides: the AI scenes use it */
    const measure = () => {
      const { width: w, height: h } = svg.current.getBoundingClientRect();
      roomy.current = w / Math.max(0.01, Math.min(w / 600, h / 620)) > 740;
      const u = last.current; last.current = -1;
      draw(still === 'ai' ? T.end : still ? T.ai + 50 : Math.max(0, u));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(svg.current); measure();
    return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <svg ref={svg} className="svc-svg" viewBox="0 0 600 620" role="img"
      aria-label="A phone full of WhatsApp messages, a month-end spreadsheet, the same customer typed three times and an approval form stuck on a desk drop into three connected layers: sell more, run leaner, stay in control. AI then runs through all three: the quote is sent, the customer is filed once, month-end fills itself and the approval goes through.">
      <defs>
        <linearGradient id="svcTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7D64A" /><stop offset="0.55" stopColor="#E8B317" /><stop offset="1" stopColor="#C8940F" /></linearGradient>
        <linearGradient id="svcL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9A6F0A" /><stop offset="1" stopColor="#B8860B" /></linearGradient>
        <linearGradient id="svcR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8A6108" /><stop offset="1" stopColor="#6B4A06" /></linearGradient>
        <linearGradient id="svcBeam" x1="0" y1="0" x2="1" y2="0"><stop className="svc-b0" offset="0" stopOpacity="0" /><stop className="svc-b0" offset="0.34" /><stop className="svc-b1" offset="0.5" /><stop className="svc-b0" offset="0.66" /><stop className="svc-b0" offset="1" stopOpacity="0" /></linearGradient>
        <linearGradient id="svcSheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <clipPath id="svcTopClip"><path d={top} /></clipPath>
        <radialGradient id="svcGlow"><stop offset="0" stopColor="#E8B317" stopOpacity="0.5" /><stop offset="1" stopColor="#E8B317" stopOpacity="0" /></radialGradient>
      </defs>
      {[2, 1, 0].map((i) => (
        <g key={i}>
          <g ref={keep('plate', i)}>
            <ellipse ref={keep('glow', i)} cx="0" cy="34" rx="290" ry="120" fill="url(#svcGlow)" />
            <g className="svc-bob" style={{ animationDelay: `${-i * 0.5}s` }}>
            <path ref={keep('ring', i)} className="svc-ring" d={top} opacity="0" />
            <path className="svc-wl" d={wallL} />
            <path className="svc-wr" d={wallR} />
            <path className="svc-top" d={top} />
            <g ref={keep('lit', i)}>
              <path d={wallL} fill="url(#svcL)" />
              <path d={wallR} fill="url(#svcR)" />
              <path d={top} fill="url(#svcTop)" />
              <path className="svc-edge" d={`M${-RX} ${RY / 2} L0 ${RY} L${RX} ${RY / 2}`} />
              <g clipPath="url(#svcTopClip)"><rect className="svc-sheen" x="-50" y={-RY} width="100" height={RY * 2} fill="url(#svcSheen)" style={{ animationDelay: `${i * 0.9}s` }} /></g>
            </g>
            <g transform={`translate(${-RX + 16} ${RY / 2 + 28}) skewY(${LEAN})`}>
              <text ref={keep('name', i)} className="svc-wt">{SERVICES[i].name}</text>
              <text ref={keep('litName', i)} className="svc-wt svc-wt-on">{SERVICES[i].name}</text>
            </g>
            {SERVICES[i].services.map(([icon, name], n) => (
                <g key={name} ref={keep('token', i * 3 + n)}>
                  <g className="svc-tokbob" style={{ animationDelay: `${-(i * 3 + n) * 0.45}s` }}>
                  <path className="svc-tok" d={HEX} />
                  <svg className="svc-tok-ic" x="-11" y="-11" width="22" height="22" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    dangerouslySetInnerHTML={{ __html: ICON_PATHS[icon] }} />
                  </g>
                </g>
            ))}
            {i < 2 && (
              /* work passing down to the next layer */
              <g ref={keep('flow', i)} className="svc-flow" opacity="0">
                {[-96, -32, 40, 104].map((x, k) => <circle key={x} className="svc-drop" cx={x} cy="0" r="3.4" style={{ '--y0': `${RY + WALL - Math.abs(x) * 0.26}px`, animationDelay: `${-k * 0.55}s` }} />)}
              </g>
            )}
            </g>
          </g>
          <rect ref={keep('beam', i)} className="svc-beam" x={CX - 13} width="26" y="0" height="0" fill="url(#svcBeam)" />
        </g>
      ))}
      {still !== true && AI_CARDS.map(({ key }) => <path key={key} ref={keep('wire', key)} className="ai-wire" opacity="0" />)}
      {still !== true && AI_CARDS.map(({ key }, n) => {
        const Art = AI_ART[key];
        return <g key={key} ref={keep('card', key)} opacity="0"><g className="ls-float" style={{ animationDelay: `${(-n * 1.3).toFixed(1)}s` }}><Art /></g></g>;
      })}
      {!still && LOOSE.map(({ key }, n) => {
        const Art = LOOSE_ART[key];
        return <g key={key} ref={keep('loose', key)}><g className="ls-float" style={{ animationDelay: `${(-n * 1.7).toFixed(1)}s` }}><Art /></g></g>;
      })}
    </svg>
  );
});

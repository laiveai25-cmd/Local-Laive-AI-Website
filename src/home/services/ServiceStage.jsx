/* The picture beside the services copy, drawn in SVG and driven by scroll.

   Story: the business as one hexagonal block with loose work around it (a WhatsApp
   thread, a month-end spreadsheet, the same record typed three times, a paper approval).
   As you scroll, the block opens into three plates (Sell more / Run leaner / Stay in
   control), each piece of loose work drops into the plate that takes it over, and that
   plate lights up. At the end the plates close up, a light (the AI service) lands in the top
   one and glows through all three, and the loose work comes back out of the layers solved.
   The platforms themselves are drawn in PlateParts.jsx.

   `stage.current.draw(u)` places everything for a moment u on the timeline (stage-map.js).
   It sets attributes directly, so React does not re-render while you scroll. */
import { memo, useEffect, useImperativeHandle, useRef } from 'react';
import { SERVICES } from '../../content/home.js';
import { clamp01 } from '../../lib/scroll.js';
import { AI_ART } from './AiScenes.jsx';
import { LOOSE_ART } from './LooseScenes.jsx';
import { Core, IconBlock, LightIn, PlateDefs, Spill, THREAD_TOP } from './PlateParts.jsx';
import { LEAN, NAME_AT, PLATE } from './plate-shape.js';
import { AI_CARDS, CLOSED, CX, JOBS, LINKED, LOOSE, OPEN, RY, SPOTS, T, WALL } from './stage-map.js';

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
      place(el, x, y - 28 - 34 * (1 - pop), 0.6 + 0.4 * pop);     // the block drops in from above and stays put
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
    set(wire, 'd', `M${CX + c.side * 136} ${ys[c.plate].toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)}`);
    fade(wire, seg(out, 0.5, 1) * (1 - 0.6 * dim));
  });
}

/* The light comes down into the port; then each platform's core wakes in turn and lights the
   ground below it. Parts that are dark are not drawn at all. */
function drawLight(parts, u) {
  const show = (el, o) => { set(el, 'display', o > 0.001 ? 'inline' : 'none'); fade(el, o); };
  const down = seg(u, T.ai + 2, T.ai + 22);
  show(parts.port[0], seg(u, T.ai - 6, T.ai + 8));
  show(parts.col[0], clamp01(down * 3));
  fade(parts.eye[0], seg(down, 0.75, 1));
  set(parts.col[0], 'transform', `translate(0 ${(THREAD_TOP * (1 - down)).toFixed(1)}) scale(1 ${down.toFixed(3)})`);
  parts.core.forEach((el, i) => {
    const start = T.ai + 18 + i * 11;
    show(el, seg(u, start, start + 16));
    show(parts.spill[i], seg(u, start + 6, start + 20) * (i < 2 ? 0.95 : 0.5) * +parts.lit[i].drawn.opacity);
  });
}

/** still: false = follows the scroll; true = the opened block at rest; "ai" = the AI chapter at rest. */
export const ServiceStage = memo(function ServiceStage({ ref, still = false }) {
  const svg = useRef(null), last = useRef(-1), roomy = useRef(false);
  const parts = useRef({ plate: [], lit: [], glow: [], ring: [], flow: [], name: [], litName: [], token: [], port: [], col: [], eye: [], core: [], spill: [], loose: {}, card: {}, wire: {} });
  const keep = (kind, key) => (el) => { parts.current[kind][key] = el; };

  const draw = (u) => {
    if (Math.abs(u - last.current) < 0.02) return;
    last.current = u;
    const open = seg(u, T.sell - 26, T.sell + 22), link = seg(u, T.ai, T.ai + 30);
    const ys = STARTS.map((_, i) => mix(mix(CLOSED[i], OPEN[i], open), LINKED[i], link));
    drawPlates(parts.current, u, ys, open, link);
    if (!still) drawLoose(parts.current, u, ys, open);
    if (still !== true) drawAi(parts.current, u, ys, roomy.current);
    drawLight(parts.current, u);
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
      <PlateDefs />
      {[2, 1, 0].map((i) => (
        <g key={i}>
          <g ref={keep('plate', i)}>
            <ellipse ref={keep('glow', i)} cx="0" cy="34" rx="290" ry="120" fill="url(#svcGlow)" />
            <g className="svc-bob" style={{ animationDelay: `${-i * 0.5}s` }}>
              <Spill i={i} keep={keep} />
              <path ref={keep('ring', i)} className="svc-ring" d={PLATE.top} opacity="0" />
              <path className="svc-wall" d={PLATE.body} fill="url(#svcBase)" />
              <path className="svc-top" d={PLATE.top} />
              <g ref={keep('lit', i)}>
                <path d={PLATE.body} fill="url(#svcWall)" />
                <path d={PLATE.top} fill="url(#svcTop)" />
                <path className="svc-edge svc-edge-soft" d={PLATE.edge} stroke="url(#svcRim)" />
                <path className="svc-edge" d={PLATE.edge} stroke="url(#svcRim)" />
                <g clipPath="url(#svcTopClip)"><rect className="svc-sheen" x="-50" y={-RY} width="100" height={RY * 2} fill="url(#svcSheen)" style={{ animationDelay: `${i * 0.9}s` }} /></g>
                <Core i={i} keep={keep} />
              </g>
              <g transform={`translate(${NAME_AT.join(' ')}) skewY(${LEAN})`}>
                <text ref={keep('name', i)} className="svc-wt">{SERVICES[i].name}</text>
                <text ref={keep('litName', i)} className="svc-wt svc-wt-on">{SERVICES[i].name}</text>
              </g>
              {i === 0 && <LightIn keep={keep} />}
              {SERVICES[i].services.map(([icon, name], n) => <g key={name} ref={keep('token', i * 3 + n)}><IconBlock icon={icon} /></g>)}
              {i < 2 && (
                /* work passing down to the next layer */
                <g ref={keep('flow', i)} className="svc-flow" opacity="0">
                  {[-96, -32, 40, 104].map((x, k) => <circle key={x} className="svc-drop" cx={x} cy="0" r="3.4" style={{ '--y0': `${RY + WALL - Math.abs(x) * 0.26}px`, animationDelay: `${-k * 0.55}s` }} />)}
                </g>
              )}
            </g>
          </g>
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

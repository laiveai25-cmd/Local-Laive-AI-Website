/* The outlines of the three platforms and of the icon blocks on them: hexagons seen from
   above, with corners whose curvature builds up and dies away smoothly ("G2", as on Apple's
   devices) instead of starting and stopping at once like an ordinary rounded corner. */
import { RX, RY, WALL } from './stage-map.js';

const round = (v) => +v.toFixed(2);

/** half-width, half-depth, thickness, corner radius. ease: how much of each corner is transition
    curve rather than circle. Worked out on a flat, regular hexagon, then squashed to its depth
    (an even squash keeps the corners smooth).
    Returns SVG paths: `top` face, one-piece `body` below it, and the front `edge` between the two. */
export function hexShape(halfWidth, halfDepth, thickness, radius, ease = 0.6) {
  const R = halfWidth / Math.cos(Math.PI / 6), squash = halfDepth / R;
  const corners = [[0, -R], [halfWidth, -R / 2], [halfWidth, R / 2], [0, R], [-halfWidth, R / 2], [-halfWidth, -R / 2]];
  const turn = (Math.PI / 6) * ease, half = Math.tan(turn / 2), arm = radius * half;
  const lead = 0.75 * arm * (1 + half * half), start = radius * Math.tan(Math.PI / 6) - arm;

  /* One corner: transition curve, circular arc, transition curve. */
  const corner = (i, drop = 0) => {
    const at = corners[i];
    const toward = ([x, y]) => { const dx = x - at[0], dy = y - at[1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
    const spin = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    const go = (p, dir, d) => [p[0] + dir[0] * d, p[1] + dir[1] * d];
    const xy = ([x, y]) => `${round(x)} ${round(y * squash + drop)}`;
    const back = toward(corners[(i + 5) % 6]), on = toward(corners[(i + 1) % 6]);
    const in2 = go(at, back, start), in3 = go(in2, spin([-back[0], -back[1]], turn), arm);
    const out2 = go(at, on, start), out3 = go(out2, spin([-on[0], -on[1]], -turn), arm);
    return {
      from: xy(go(at, back, start + 3 * lead)),
      curve: `C${xy(go(at, back, start + lead))} ${xy(in2)} ${xy(in3)} A${round(radius)} ${round(radius * squash)} 0 0 1 ${xy(out3)} C${xy(out2)} ${xy(go(at, on, start + lead))} ${xy(go(at, on, start + 3 * lead))}`,
    };
  };
  const run = (ids, drop) => ids.map((i, n) => { const c = corner(i, drop); return n ? `L${c.from} ${c.curve}` : c.curve; }).join(' ');
  const front = [2, 3, 4];
  return {
    top: `M${corner(0).from} ${run([0, 1, 2, 3, 4, 5])} Z`,
    body: `M${halfWidth} 0 L${corner(2, thickness).from} ${run(front, thickness)} L${-halfWidth} 0 Z`,
    edge: `M${corner(2).from} ${run(front)}`,
  };
}

export const PLATE = hexShape(RX, RY, WALL, 80);
/** An icon block: a small platform of the same proportions. */
const BLOCK_W = 42;
export const BLOCK_WALL = 14;
export const BLOCK = hexShape(BLOCK_W, (BLOCK_W * RY) / RX, BLOCK_WALL, 17);

/** Where a platform's name starts, and the slant (in degrees) that lays it along the front edge. */
const INSET = 28, BASELINE = 28, CUT = 16;
export const NAME_AT = [-RX + INSET, (RY / 2 + BASELINE + ((INSET - CUT) * RY) / 2 / RX).toFixed(2)];
export const LEAN = (Math.atan(RY / 2 / RX) * 180) / Math.PI;

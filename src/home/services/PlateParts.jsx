/* The parts a platform is drawn from: its colours, the raised icon blocks on it and the light
   that runs through all three in the AI chapter. ServiceStage.jsx puts them together and moves
   them; `keep(kind, index)` hands it the pieces it has to move. */
import { ICON_PATHS } from '../../components/icon-paths.js';
import { BLOCK, BLOCK_WALL, PLATE } from './plate-shape.js';
import { RX } from './stage-map.js';

/* ---- colours ---- */

/** Stops are [offset, colour or .class, opacity]. A class takes its colour from the theme (services.css). */
function Gradient({ id, stops, round = false, ...line }) {
  const Tag = round ? 'radialGradient' : 'linearGradient';
  return (
    <Tag id={id} {...line}>
      {stops.map(([offset, colour, opacity]) => (
        <stop key={offset} offset={offset} stopOpacity={opacity}
          {...(colour[0] === '.' ? { className: colour.slice(1) } : { stopColor: colour })} />
      ))}
    </Tag>
  );
}

const ACROSS = { gradientUnits: 'userSpaceOnUse', x1: String(-RX), y1: '0', x2: String(RX), y2: '0' };
const line = (x1, y1, x2, y2) => ({ x1, y1, x2, y2 });
const SHINE = '#FFF7D6';

export function PlateDefs() {
  return (
    <defs>
      <Gradient id="svcTop" {...line('0', '0', '1', '1')} stops={[['0', '#F7D64A'], ['0.55', '#E8B317'], ['1', '#C8940F']]} />
      {/* the gold wall: brightest where it turns toward you */}
      <Gradient id="svcWall" {...ACROSS} stops={[['0', '#6F4E06'], ['0.09', '#976C0A'], ['0.34', '#AF7F0B'], ['0.42', '#BB890D'], ['0.475', '#CC9714'], ['0.53', '#B5830C'], ['0.6', '#986D09'], ['0.69', '#866008'], ['0.88', '#6E4E0A'], ['1', '#4A3204']]} />
      <Gradient id="svcBase" {...ACROSS} stops={[['0', '.svc-w1'], ['0.12', '.svc-w0'], ['0.43', '.svc-w0'], ['0.57', '.svc-w1'], ['1', '.svc-w1']]} />
      <Gradient id="svcRim" {...ACROSS} stops={[['0', SHINE, '0.1'], ['0.12', SHINE, '0.7'], ['0.47', SHINE, '1'], ['0.8', SHINE, '0.6'], ['1', SHINE, '0.08']]} />
      {/* the light in the AI chapter */}
      <Gradient round id="svcBloom" stops={[['0', '#FFF3C4', '0.95'], ['0.18', '#FFE28A', '0.55'], ['0.45', '#F7C93A', '0.2'], ['1', '#E8B317', '0']]} />
      <Gradient round id="svcPool" stops={[['0', '#FFFDF2', '0.95'], ['0.2', '#FFF3C4', '0.7'], ['0.55', '#FFE07A', '0.25'], ['1', '#FFD84A', '0']]} />
      <Gradient round id="svcSpill" stops={[['0', '#FFF1B8', '0.9'], ['0.35', '#FFD95A', '0.42'], ['1', '#E8B317', '0']]} />
      <Gradient round id="svcCore" stops={[['0', '#FFF6D0', '0.72'], ['0.5', '#FFD75A', '0.27'], ['1', '#E8B317', '0']]} />
      <Gradient id="svcThread" {...line('0', '0', '0', '1')} stops={[['0', '.svc-f0', '0'], ['0.4', '.svc-f0', '0.5'], ['0.78', '.svc-f1', '0.95'], ['1', '#FFFFFF', '1']]} />
      <clipPath id="svcBodyClip"><path d={PLATE.body} /></clipPath>
      <Gradient id="svcSheen" {...line('0', '0', '1', '0')} stops={[['0', '#fff', '0'], ['0.5', '#fff', '0.55'], ['1', '#fff', '0']]} />
      {/* the icon blocks */}
      <Gradient id="svcKeyT" {...line('0', '0', '1', '1')} stops={[['0', '#423823'], ['0.5', '#211B11'], ['1', '#130F09']]} />
      <Gradient id="svcKeyW" {...line('0', '0', '1', '0')} stops={[['0', '#070503'], ['0.3', '#1D170D'], ['0.46', '#57451C'], ['0.6', '#1A150B'], ['1', '#050402']]} />
      <Gradient id="svcKeyR" {...line('0', '0', '0.3', '1')} stops={[['0', '#FFF0B8', '0.3'], ['1', '#FFE9A0', '0.95']]} />
      <clipPath id="svcTopClip"><path d={PLATE.top} /></clipPath>
      <Gradient round id="svcGlow" stops={[['0', '#E8B317', '0.5'], ['1', '#E8B317', '0']]} />
    </defs>
  );
}

/* ---- icon blocks ---- */

/* The icon is drawn four times, each a little higher, so it stands up from the block:
   [height, colour, line width]. It lies on the face, so it is squashed like the hexagon. */
const RAISED = [[1.2, '#050402', 2.6], [-0.6, '#6F4E06', 2.3], [-2.4, '#9A6F0A', 2.3], [-4.2, '#FFDF6B', 2.1]];
const ICON_SIZE = 1.82, ICON_SQUASH = 0.56;
const raised = (paths) => RAISED.map(([y, colour, width]) =>
  `<g transform="translate(0 ${y}) scale(${ICON_SIZE} ${(ICON_SIZE * ICON_SQUASH).toFixed(3)}) translate(-12 -12)" stroke="${colour}" stroke-width="${width}">${paths}</g>`).join('');

/** A dark block with a raised gold icon, and the shadow it throws on the platform. */
export function IconBlock({ icon }) {
  return (
    <>
      <path className="svc-key-shade" d={BLOCK.top} transform="translate(10 13) scale(1.08)" opacity=".13" />
      <path className="svc-key-shade" d={BLOCK.top} transform="translate(6 10)" opacity=".3" />
      <g transform={`translate(0 ${-BLOCK_WALL / 2})`}>
        <path d={BLOCK.body} fill="url(#svcKeyW)" />
        <path className="svc-key" d={BLOCK.top} fill="url(#svcKeyT)" stroke="url(#svcKeyR)" />
        <g className="svc-key-ic" dangerouslySetInnerHTML={{ __html: raised(ICON_PATHS[icon]) }} />
      </g>
    </>
  );
}

/* ---- the light core (AI chapter): it lands in a port on the top platform and glows out of the
   middle of all three, with a soft pulse passing down through them ---- */

const PORT_Y = -42;                 // the port, toward the back of the top face
export const THREAD_TOP = -140;     // where the thread of light above it fades out

const OnTop = ({ children }) => <g clipPath="url(#svcTopClip)">{children}</g>;
const OnWall = ({ children }) => <g clipPath="url(#svcBodyClip)">{children}</g>;

/** Light on the ground under a platform. */
export const Spill = ({ i, keep }) => <ellipse ref={keep('spill', i)} cx="0" cy="130" rx="165" ry="28" fill="url(#svcSpill)" opacity="0" />;

/** The glow inside platform i (0 = the top one), and the pulse that reaches it after the ones above. */
export function Core({ i, keep }) {
  return (
    <g ref={keep('core', i)} opacity="0">
      <OnTop><ellipse cx="0" cy={PORT_Y} rx="170" ry="80" fill="url(#svcPool)" opacity={i ? '0.55' : '0.95'} /></OnTop>
      <OnWall><ellipse cx="4" cy="110" rx="98" ry="44" fill="url(#svcCore)" /></OnWall>
      <g className="svc-pulse" style={{ animationDelay: `${(0.75 + i * 0.5).toFixed(2)}s` }}>
        <OnTop><path d={PLATE.top} fill="#FFF6D0" opacity="0.34" /></OnTop>
        <path d={PLATE.body} fill="#FFE9A0" opacity="0.1" />
        <OnTop><ellipse cx="0" cy={PORT_Y} rx="190" ry="92" fill="url(#svcPool)" /></OnTop>
        <OnWall><ellipse cx="4" cy="110" rx="120" ry="50" fill="url(#svcCore)" /></OnWall>
        <path className="svc-edge svc-edge-hot" d={PLATE.edge} stroke="url(#svcRim)" />
      </g>
    </g>
  );
}

/** The port in the top platform and the thread of light coming down into it. */
export function LightIn({ keep }) {
  return (
    <>
      <g ref={keep('port', 0)} opacity="0">
        <ellipse cx="0" cy={PORT_Y} rx="20" ry="9.4" fill="#8A6108" />
        <ellipse cx="0" cy={PORT_Y + 0.8} rx="18.6" ry="8.6" fill="#F2D36A" />
        <ellipse cx="0" cy={PORT_Y} rx="17" ry="7.8" fill="#4A3606" />
        <ellipse ref={keep('eye', 0)} opacity="0" cx="0" cy={PORT_Y + 1} rx="15" ry="6.4" fill="#FFFDF2" />
      </g>
      <g ref={keep('col', 0)} opacity="0">
        <ellipse className="svc-bloom" cx="0" cy="-54" rx="72" ry="92" fill="url(#svcBloom)" />
        <ellipse cx="0" cy="-62" rx="15" ry="80" fill="url(#svcBloom)" opacity="0.88" />
        <path d={`M-1.1 ${THREAD_TOP} H1.1 L2.6 ${PORT_Y} A2.6 1.2 0 0 1 -2.6 ${PORT_Y} Z`} fill="url(#svcThread)" />
        <ellipse className="svc-drip" cx="0" cy="0" rx="6" ry="22" fill="url(#svcBloom)" />
        <ellipse cx="0" cy={PORT_Y} rx="34" ry="15" fill="url(#svcPool)" />
      </g>
    </>
  );
}

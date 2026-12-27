/* The AI chapter: the four problems from the start of the section come back out of the
   layers, solved. Each is a small looping scene, drawn with the same parts as the loose work.
     Sell more        the phone gets its quote, and the quote is logged
     Run leaner       the customer is typed once and filed everywhere; month-end fills itself
     Stay in control  the approval moves desk to desk and leaves a time at each one
   Moving parts have the class `ac` and play from the start once the card has risen (.run);
   at rest the drawing is the finished state, which is what the still version shows. */
import { Bubble, Card, Laptop, Phone, SYSTEMS, Slip, Typing } from './scene-parts.jsx';

const Tick = ({ x, y, r }) => (
  <g>
    <circle className="ai-tick" cx={x} cy={y} r={r} />
    <path className="ai-tickp" d={`M${x - r * 0.45} ${y} l${r * 0.33} ${r * 0.36} l${r * 0.6} ${-r * 0.72}`} />
  </g>
);

const Pill = ({ at, x, y, w, children }) => (
  <g className={at}><rect className="ai-pill" x={x} y={y} width={w} height="18" rx="9" /><text className="ls-t ai-pillt" x={x + w / 2} y={y + 12.8} textAnchor="middle">{children}</text></g>
);

/* Dims a card once the next scene is on show (--dim, set by ServiceStage.jsx). */
const Veil = ({ x, y, w, h, r }) => <rect className="ai-veil" x={x} y={y} width={w} height={h} rx={r} />;

/* The gold tab that marks a scene as the AI's work. */
const Mark = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path className="ai-mark" d="M0 -14 L12.2 -7 V7 L0 14 L-12.2 7 V-7 Z" />
    <text className="ai-markt" y="3.9" textAnchor="middle">AI</text>
  </g>
);

function Reply() {
  return (
    <g style={{ '--d': '9s' }}>
      <Phone ai>
        <Bubble at="ac a1" y={-64} w={86} h={32} lines={['Any news on', 'my quote?']} />
        <Bubble at="ac a-typ" fill="ai-out" x={12} y={-26} w={37}><Typing gap={0.1} /></Bubble>
        <Bubble at="ac a2" fill="ai-out" x={-41} y={-26} w={90} lines={['Yes, here it is']} />
        <Bubble at="ac a3" fill="ai-out" x={-23} y={-2} w={72} h={34}>
          <rect className="ai-doc" x="-15" y="5" width="16" height="20" rx="2.5" /><path className="ai-docl" d="M-11.5 11 h9 M-11.5 15 h9 M-11.5 19 h5" />
          <text className="ls-t ls-lab" x="6" y="13.5">Quote</text><text className="ls-t ai-sub" x="6" y="25">PDF</text>
        </Bubble>
        <Bubble at="ac a4" y={38} w={95} lines={['Perfect, thanks']} />
      </Phone>
      <Veil x={-63} y={-108} w={126} h={216} r={21} />
      <Mark x={-60} y={-98} />
    </g>
  );
}

function Logged() {
  return (
    <g style={{ '--d': '9s' }}>
      <Card ai x={-74} y={-21} w={148} h={42} r={13} />
      <text className="ls-t ls-lab" x="-60" y="-3">Quote logged</text>
      <text className="ls-t ai-sub" x="-60" y="11">Follow-up set</text>
      <circle className="ls-node" cx="54" r="9.5" />
      <g className="ac a5"><Tick x={54} y={0} r={9.5} /></g>
      <Veil x={-75} y={-22} w={150} h={44} r={14} />
    </g>
  );
}

function Once() {
  return (
    <g style={{ '--d': '7.8s' }}>
      <Card ai x={-110} y={-76} w={220} h={152} r={14} />
      <text className="ls-h" x="-92" y="-52">Customer, typed once</text>
      <rect className="ls-cell" x="-96" y="-42" width="192" height="22" rx="6" />
      <rect className="ls-num ac a-type" x="-87" y="-34.5" width="118" height="7" rx="3.5" />
      {SYSTEMS.map((name, k) => (
        <g key={name} transform={`translate(${-96 + k * 66} 0)`}>
          <circle className="ai-drop" cx="30" cy="-16" r="3.2" style={{ '--k': k }} />
          <rect className="ls-cell" width="60" height="66" rx="6" />
          <text className="ls-t ls-lab" x="7" y="15">{name}</text>
          <rect className="ls-num ac a-file" x="7" y="24" width="46" height="7" rx="3.5" />
          <rect className="ls-num ac a-file" x="7" y="36" width="34" height="7" rx="3.5" />
          <g className="ac a-filed"><Tick x={48} y={55} r={6.5} /></g>
        </g>
      ))}
      <Veil x={-111} y={-77} w={222} h={154} r={15} />
      <Mark x={-108} y={-70} />
    </g>
  );
}

function Closed() {
  return (
    <g style={{ '--d': '7.8s' }}>
      <Laptop ai title="Month-end" titleX={-92} at="ac a-cell" filled={11}>
        <Pill at="ac a-ready" x={46} y={-68} w={54}>Ready</Pill>
        <g className="ac a-ready"><rect className="ls-cell ai-ok" x="54" y="30" width="46" height="20" /><path className="ai-okp" d="M71 40 l4.5 4.5 l8.5 -9.5" /></g>
      </Laptop>
      <Veil x={-111} y={-79} w={222} h={142} r={11} />
      <Mark x={-108} y={-72} />
    </g>
  );
}

function Approved() {
  return (
    <g style={{ '--d': '8.4s' }}>
      <Card ai x={-110} y={-68} w={220} h={136} r={14} />
      <text className="ls-h" x="-92" y="-44">Approval form</text>
      <Pill at="ac a-t3" x={34} y={-57} w={66}>Approved</Pill>
      <path className="ls-line ls-dash" d="M-70 0 H70" />
      {[['Sales', '09:10'], ['Finance', '09:24'], ['MD', '10:05']].map(([name, time], k) => (
        <g key={name} transform={`translate(${-70 + k * 70} 0)`}>
          <circle className="ls-node" r="16" />
          <g className={`ac a-t${k + 1}`}><Tick x={0} y={0} r={16} /></g>
          <text className="ls-t ls-lab" y="34" textAnchor="middle">{name}</text>
          <text className={`ls-t ai-sub ac a-t${k + 1}`} y="49" textAnchor="middle">{time}</text>
        </g>
      ))}
      <g className="ac a-slip"><Slip y={-32} /></g>
      <Veil x={-111} y={-69} w={222} h={138} r={15} />
      <Mark x={-108} y={-62} />
    </g>
  );
}

export const AI_ART = { reply: Reply, logged: Logged, once: Once, closed: Closed, approved: Approved };

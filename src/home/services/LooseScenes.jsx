/* The loose work at the start of the services section. Each is a small scene that acts out its
   problem in a loop: every moving part has the class `sc` and runs on its scene's clock, --d
   (timings in styles/services-scenes.css). */
import { Bubble, Card, Laptop, Phone, SYSTEMS, Slip, Typing } from './scene-parts.jsx';

/* The customer keeps asking, the reply is "let me check", the phone buzzes. */
function Chat() {
  return (
    <g className="sc-buzz" style={{ '--d': '7s' }}>
      <Phone>
        <g className="sc s5"><circle className="ls-badge" cx="42" cy="-84" r="8.5" /><text className="ls-badget" x="42" y="-80.2" textAnchor="middle">3</text></g>
        <Bubble at="sc s1" y={-64} w={86} h={32} lines={['Any news on', 'my quote?']} />
        <Bubble at="sc s-typ" fill="ls-out" x={12} y={-26} w={37}><Typing gap={0.14} /></Bubble>
        <Bubble at="sc s2" fill="ls-out" x={-37} y={-26} w={86} lines={['Let me check…']} />
        <Bubble at="sc s3" y={2} w={86} lines={['Still waiting…']} />
        <Bubble at="sc s4" y={30} w={50} lines={['Hello?']} />
      </Phone>
    </g>
  );
}

/* Month-end typed in cell by cell until one cell breaks. */
function Sheet() {
  return (
    <g style={{ '--d': '8s' }}>
      <Laptop title="Month-end.xlsx" titleX={-96} at="sc s-cell" cursor>
        <g className="sc s-err"><rect className="ls-cell ls-bad" x="54" y="30" width="46" height="20" /><text className="ls-t ls-badt" x="77" y="44.5" textAnchor="middle">#REF!</text></g>
      </Laptop>
    </g>
  );
}

/* The same customer typed into three systems, one after the other. */
function Copies() {
  return (
    <g style={{ '--d': '6s' }}>
      <Card x={-110} y={-70} w={220} h={140} r={14} />
      <text className="ls-h" x="-96" y="-46">Same customer, again</text>
      {SYSTEMS.map((name, k) => (
        <g key={name} transform={`translate(${-96 + k * 66} -32)`}>
          <rect className="ls-cell" width="60" height="84" rx="6" />
          <text className="ls-t ls-lab" x="7" y="15">{name}</text>
          {[46, 34, 40].map((w, i) => <rect key={w} className={`ls-num sc s-type t${k + 1}`} x="7" y={26 + i * 14} width={w} height="7" rx="3.5" style={i ? { animationDelay: `${i * 0.25}s` } : undefined} />)}
          <text className={`ls-t ls-count sc s${[1, 3, 5][k]}`} x="53" y="77" textAnchor="end">×{k + 1}</text>
        </g>
      ))}
    </g>
  );
}

/* An approval form walked from desk to desk, stuck at the second one while a phone rings. */
function Paper() {
  return (
    <g style={{ '--d': '7s' }}>
      <Card x={-110} y={-66} w={220} h={132} r={14} />
      <text className="ls-h" x="-96" y="-42">Approval form</text>
      <text className="ls-t ls-badt sc s-wait" x="96" y="-42" textAnchor="end">Waiting…</text>
      <path className="ls-line ls-dash" d="M-70 6 H70" />
      {['Sales', 'Finance', 'MD'].map((name, k) => (
        <g key={name} transform={`translate(${-70 + k * 70} 6)`}>
          <circle className="ls-node" r="16" />
          <text className="ls-t" y="38" textAnchor="middle">{name}</text>
        </g>
      ))}
      <g className="sc s-ring"><path className="ls-sign ls-ringp" d="M-9 -26 q9 -9 18 0 M-14 -31 q14 -14 28 0" /></g>
      <g className="sc s-slip"><Slip y={-9} /></g>
    </g>
  );
}

export const LOOSE_ART = { chat: Chat, sheet: Sheet, copies: Copies, paper: Paper };

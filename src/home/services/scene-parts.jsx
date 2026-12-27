/* Shapes the loose work (LooseScenes.jsx) and its solved version (AiScenes.jsx) both use,
   so the two read as the same phone, spreadsheet and form. `ai` adds the gold edge. */

export const Card = ({ ai, x, y, w, h, r }) => <rect className={'ls-card' + (ai ? ' ai-card' : '')} x={x} y={y} width={w} height={h} rx={r} />;

/** A WhatsApp screen; the messages go inside. */
export function Phone({ ai, children }) {
  return (
    <>
      <Card ai={ai} x={-62} y={-107} w={124} h={214} r={20} />
      <rect className="ls-screen" x="-55" y="-99" width="110" height="198" rx="14" />
      <path className="ls-wa" d="M-55 -85 a14 14 0 0 1 14 -14 h82 a14 14 0 0 1 14 14 v12 h-110 Z" />
      <text className="ls-wat" x="-45" y="-80">WhatsApp</text>
      {children}
      <rect className="ls-in" x="-49" y="72" width="98" height="18" rx="9" />
    </>
  );
}

/** A message. `at` is the class that times it, `fill` the bubble colour, lines are 12 apart. */
export function Bubble({ at, fill = 'ls-in', x = -49, y, w, h = 20, lines = [], children }) {
  return (
    <g className={at}>
      <rect className={fill} x={x} y={y} width={w} height={h} rx="9" />
      {lines.map((t, i) => <text key={t} className="ls-t" x={x + 7} y={y + (lines.length > 1 ? 13 : 14) + i * 12}>{t}</text>)}
      {children}
    </g>
  );
}

/** Three bouncing dots: someone is typing. */
export const Typing = ({ gap }) => [0, 1, 2].map((k) => (
  <circle key={k} className="ls-dot" cx={22 + k * 8.5} cy="-16" r="2.4" style={{ animationDelay: `${(k * gap).toFixed(2)}s` }} />
));

const COLS = [-96, -46, 4, 54], ROWS = [-18, 6, 30], INK = [24, 30, 18, 27];

/** A month-end sheet on a laptop. `at` times the numbers, `filled` is how many cells hold one. */
export function Laptop({ ai, title, titleX, at, filled = 12, cursor = false, children }) {
  return (
    <>
      <Card ai={ai} x={-110} y={-78} w={220} h={140} r={10} />
      <path className="ls-base" d="M-128 62 H128 L118 75 H-118 Z" />
      <text className="ls-h" x={titleX} y="-55">{title}</text>
      {COLS.map((x) => <rect key={x} className="ls-cell ls-head" x={x} y="-44" width="46" height="20" />)}
      {ROWS.map((y, r) => COLS.map((x, c) => {
        const k = r * 4 + c;
        return (
          <g key={k} style={{ '--k': k }}>
            <rect className="ls-cell" x={x} y={y} width="46" height="20" />
            {k < filled && <rect className={`ls-num ${at}`} x={x + 8} y={y + 7} width={INK[(k * 3) % 4]} height="6" rx="3" />}
            {cursor && <rect className="ls-sel sc s-sel" x={x} y={y} width="46" height="20" />}
          </g>
        );
      }))}
      {children}
    </>
  );
}

/** A paper form, drawn from its top edge. */
export const Slip = ({ y }) => (
  <>
    <rect className="ls-slip" x="-11" y={y} width="22" height="28" rx="3" />
    <path className="ls-line" d={`M-6 ${y + 7} H6 M-6 ${y + 13} H6 M-6 ${y + 19} H2`} />
  </>
);

export const SYSTEMS = ['CRM', 'Accounts', 'Excel'];

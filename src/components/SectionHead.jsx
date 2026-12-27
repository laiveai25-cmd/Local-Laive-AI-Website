/* What every section opens with: the gold label, the heading and, on some, a line under it. */
import { FadeIn } from './effects.jsx';

/** The small gold line above a title: uppercase, wide-spaced, with the hexagon bullet. */
export function SectionLabel({ children }) {
  return <span className="sec-label"><i className="hex-dot" aria-hidden="true"></i>{children}</span>;
}

/** label, then the heading (children), then an optional lead paragraph, rising in one after the other. */
export function SectionHead({ label, lead, centred = false, children }) {
  return (
    <div className={'sec-head' + (centred ? ' sec-head-mid' : '')}>
      <FadeIn><SectionLabel>{label}</SectionLabel></FadeIn>
      <FadeIn delay={0.08}><h2 className="sec-h2">{children}</h2></FadeIn>
      {lead && <FadeIn delay={0.16}><p className="sec-lead">{lead}</p></FadeIn>}
    </div>
  );
}

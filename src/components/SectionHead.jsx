/* What every section opens with: the gold label, the heading and, on some, a line under it. */
import { FadeIn } from './effects.jsx';
import { RichText } from './RichText.jsx';

/** The small gold line above a title: uppercase, wide-spaced, with the hexagon bullet. */
export function SectionLabel({ children }) {
  return <span className="sec-label"><i className="hex-dot" aria-hidden="true"></i>{children}</span>;
}

/** The words come from src/content: label, then title (*stars* = gold), then an optional lead,
    rising in one after the other. */
export function SectionHead({ label, title, lead, centred = false }) {
  return (
    <div className={'sec-head' + (centred ? ' sec-head-mid' : '')}>
      <FadeIn><SectionLabel>{label}</SectionLabel></FadeIn>
      <FadeIn delay={0.08}><h2 className="sec-h2"><RichText>{title}</RichText></h2></FadeIn>
      {lead && <FadeIn delay={0.16}><p className="sec-lead">{lead}</p></FadeIn>}
    </div>
  );
}

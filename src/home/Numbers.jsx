/* "The Numbers": counting ROI figure, proof rows and the band of governance frameworks. */
import { FadeIn } from '../components/effects.jsx';
import { SectionLabel } from '../components/SectionHead.jsx';
import { Ticker } from '../components/Ticker.jsx';
import { FRAMEWORKS, NUMBERS, STATS } from '../content/home.js';
import { useCountUp, useInView } from '../lib/hooks.js';

export function Numbers() {
  const [ref, inView] = useInView(0.4);
  const roi = useCountUp(NUMBERS.figure, inView, 1700);
  return (
    <section id="numbers" ref={ref} data-hud="Numbers" className="sec">
      <div className="fs-wrap stats-grid">
        <FadeIn className="stat-big">
          <SectionLabel>{NUMBERS.label}</SectionLabel>
          <span className="stat-mega text-3d-copper" data-final={`${NUMBERS.figure}%`}><span>{roi}%</span></span>
          <span className="stat-cap">{NUMBERS.caption}</span>
        </FadeIn>
        <div>
          {STATS.map(([value, title, text], i) => (
            <FadeIn key={title} delay={i * 0.09} className="stat-row">
              <span className="v">{value}</span>
              <div><b>{title}</b><span>{text}</span></div>
            </FadeIn>
          ))}
        </div>
      </div>
      <FadeIn><Ticker items={[...FRAMEWORKS, ...FRAMEWORKS]} label="AI governance frameworks" /></FadeIn>
    </section>
  );
}

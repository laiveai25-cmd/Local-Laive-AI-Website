/* "The Numbers": counting ROI figure, proof rows and the governance-framework ticker. */
import { FadeIn } from '../components/effects.jsx';
import { SectionLabel } from '../components/SectionLabel.jsx';
import { Ticker } from '../components/Ticker.jsx';
import { FRAMEWORKS, STATS } from '../content/home.js';
import { useCountUp, useInView } from '../lib/hooks.js';

export function Numbers() {
  const [ref, inView] = useInView(0.4);
  const roi = useCountUp(60, inView, 1700);
  return (
    <section id="numbers" ref={ref} data-hud="NUMBERS" data-screen-label="Numbers" style={{ padding: 'var(--section-y) 0 0', scrollMarginTop: 70 }}>
      <div className="fs-wrap stats-grid" style={{ marginBottom: 'clamp(40px, 6vh, 70px)' }}>
        <FadeIn>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <SectionLabel>The Numbers</SectionLabel>
            <span className="stat-mega text-3d-copper">{roi}%</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, letterSpacing: '0.16em', color: 'var(--text-muted)', maxWidth: 420, lineHeight: 1.9 }}>
              UP TO 50–60% RETURN ON INVESTMENT, REALIZED BY CLIENTS
            </span>
          </div>
        </FadeIn>
        <div>
          {STATS.map(([v, t, s], i) => (
            <FadeIn key={t} delay={i * 0.09}>
              <div className="stat-row">
                <span className="v">{v}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 17, color: 'var(--text-strong)' }}>{t}</span>
                  <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{s}</span>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
      <FadeIn>
        <div style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
          <Ticker small items={[...FRAMEWORKS, ...FRAMEWORKS]} ariaLabel="AI governance frameworks" />
        </div>
      </FadeIn>
    </section>
  );
}

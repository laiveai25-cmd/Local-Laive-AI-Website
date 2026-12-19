/* "Our partners": three still glass plaques (platform / engineering / security);
   logos sit on a white stage and regain colour on hover. */
import { FadeIn } from '../components/effects.jsx';
import { SectionLabel } from '../components/SectionLabel.jsx';
import { PARTNERS } from '../content/home.js';

function PartnerCard({ p, i, delay }) {
  return (
    <FadeIn delay={delay} className="ptn-cell">
      <article className="gl ptn-card" data-cursor="label" data-cursor-label={`0${i + 1}`}>
        <div className="ptn-stage">
          <img src={`/assets/partners/${p.slug}.png`} alt={`${p.name} logo`} className={p.inv ? 'ptn-inv' : ''} loading="lazy" />
        </div>
        <div className="ptn-meta">
          <span className="ptn-idx">0{i + 1}</span>
          <i className="ptn-rule" aria-hidden="true"></i>
          <span className="ptn-role">{p.role}</span>
        </div>
        <h3 className="ptn-name">{p.name}</h3>
        <p className="ptn-text">{p.text}</p>
      </article>
    </FadeIn>
  );
}

export function Partners() {
  return (
    <section id="partners" data-hud="PARTNERS" data-screen-label="Partners" style={{ padding: 'var(--section-y) 0', scrollMarginTop: 70 }}>
      <div className="fs-wrap">
        <div className="sec-head" style={{ marginBottom: 44 }}>
          <FadeIn><SectionLabel>Our Partners</SectionLabel></FadeIn>
          <FadeIn delay={0.08}>
            <h2 className="sec-h2" style={{ maxWidth: 760 }}>
              We don&rsquo;t build <span className="text-gradient-gold">alone</span>
            </h2>
          </FadeIn>
          <FadeIn delay={0.16}>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65, color: 'var(--text-muted)', maxWidth: 540 }}>
              Platform, engineering, and security alliances — so every deployment lands
              with the right muscle behind it.
            </p>
          </FadeIn>
        </div>
        <div className="ptn-grid">
          {PARTNERS.map((p, i) => <PartnerCard key={p.slug} p={p} i={i} delay={i * 0.09} />)}
        </div>
        <p className="ptn-swipe" aria-hidden="true"><i className="ln" style={{ transform: 'scaleX(-1)' }}></i>SWIPE<i className="ln"></i></p>
      </div>
    </section>
  );
}

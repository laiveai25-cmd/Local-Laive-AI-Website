/* "What clients say": three quote cards. */
import { FadeIn } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { SectionLabel } from '../components/SectionLabel.jsx';
import { TESTIMONIALS } from '../content/home.js';

export function Testimonials() {
  return (
    <section id="testimonials" data-hud="TESTIMONIALS" data-screen-label="Testimonials" style={{ padding: 'var(--section-y) 0', scrollMarginTop: 70 }}>
      <div className="fs-wrap">
        <div className="sec-head" style={{ alignItems: 'center', textAlign: 'center', marginBottom: 52 }}>
          <FadeIn><SectionLabel>What Clients Say</SectionLabel></FadeIn>
          <FadeIn delay={0.08}>
            <h2 className="sec-h2" style={{ maxWidth: 720, margin: '0 auto' }}>
              Results, <span className="text-gradient-gold">in their words</span>
            </h2>
          </FadeIn>
        </div>
        <div className="tst-grid">
          {TESTIMONIALS.map((t, i) => (
            <FadeIn key={t.name} delay={i * 0.09} style={{ height: '100%' }}>
              <figure className="gl tst-card">
                <span className="tst-mark" aria-hidden="true">“</span>
                <blockquote className="tst-text">{t.q}</blockquote>
                <figcaption className="tst-foot">
                  <span className="tst-ava" aria-hidden="true">{t.ini}</span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                    <span className="tst-name">{t.name}</span>
                    <span className="tst-role">{t.role}</span>
                    {t.site && (
                      <a className="tst-site" href={`https://${t.site}`} target="_blank" rel="noopener noreferrer">
                        {t.site} <Icon name="arrow-up-right" size={11} />
                      </a>
                    )}
                  </span>
                </figcaption>
              </figure>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* "Our partners": three still glass cards; logos sit on white and regain colour on hover.
   On phones the cards are a row to swipe. */
import { FadeIn } from '../components/effects.jsx';
import { SectionHead } from '../components/SectionHead.jsx';
import { SwipeHint } from '../components/SwipeHint.jsx';
import { PARTNERS, partnerLogo } from '../content/home.js';

export function Partners() {
  return (
    <section id="partners" data-hud="Partners" className="sec">
      <div className="fs-wrap">
        <SectionHead label="Our Partners" lead="Platform, engineering, and security alliances — so every deployment lands with the right muscle behind it.">
          We don&rsquo;t build <span className="text-gradient-gold">alone</span>
        </SectionHead>
        <div className="ptn-grid swipe-row">
          {PARTNERS.map((p, i) => (
            <FadeIn key={p.slug} delay={i * 0.09} className="fill">
              <article className="gl ptn-card" data-cursor="label" data-cursor-label={`0${i + 1}`}>
                <div className="ptn-stage">
                  <img src={partnerLogo(p.slug)} alt={`${p.name} logo`} className={p.inv ? 'ptn-inv' : undefined} loading="lazy" />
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
          ))}
        </div>
        <SwipeHint />
      </div>
    </section>
  );
}

/* "What clients say": quote cards in a row that scrolls sideways. */
import { Icon } from '../components/Icon.jsx';
import { ScrollRow } from '../components/ScrollRow.jsx';
import { SectionHead } from '../components/SectionHead.jsx';
import { TESTIMONIALS } from '../content/home.js';

function Card({ t }) {
  return (
    <figure className="gl tst-card">
      <span className="tst-mark" aria-hidden="true">“</span>
      <blockquote className="tst-text">{t.q}</blockquote>
      <figcaption className="tst-foot">
        <span className="tst-ava" aria-hidden="true">{t.ini}</span>
        <span className="tst-who">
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
  );
}

export function Testimonials() {
  return (
    <section id="testimonials" data-hud="Testimonials" className="sec">
      <div className="fs-wrap">
        <SectionHead centred label="What Clients Say">
          Results, <span className="text-gradient-gold">in their words</span>
        </SectionHead>
        <ScrollRow items={TESTIMONIALS} itemKey={(t) => t.name} label="Client testimonials">{(t) => <Card t={t} />}</ScrollRow>
      </div>
    </section>
  );
}

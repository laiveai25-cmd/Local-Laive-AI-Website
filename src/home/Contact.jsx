/* "Move first." — the closing call to action with contact details. */
import { Button } from '../components/Button.jsx';
import { FadeIn, Magnetic } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { PhoneNumbers } from '../components/PhoneNumbers.jsx';
import { SectionLabel } from '../components/SectionHead.jsx';
import { CONTACT_COPY as COPY } from '../content/home.js';
import { BOOKING, CONTACT } from '../content/site.js';
import { useBookLink } from '../layout/BookLink.jsx';

const Row = ({ icon, href, children }) => {
  const Tag = href ? 'a' : 'div';
  return <Tag className="contact-row" href={href}><span className="contact-ic"><Icon name={icon} size={16} /></span>{children}</Tag>;
};

export function Contact() {
  const mail = `mailto:${CONTACT.mail}`;
  const book = useBookLink();
  return (
    <section id="contact" data-hud="Contact" className="sec">
      <div className="halo" aria-hidden="true"></div>
      <div className="fs-wrap contact-grid">
        <div className="contact-copy">
          <FadeIn><SectionLabel>{COPY.label}</SectionLabel></FadeIn>
          <h2 className="cta-h1">
            <span className="ht-line"><FadeIn as="span" className="cta-w txt-stroke-gold">{COPY.title[0]}</FadeIn></span>{' '}
            <span className="ht-line"><FadeIn as="span" delay={0.12} className="cta-w text-gradient-gold">{COPY.title[1]}</FadeIn></span>
          </h2>
          <FadeIn delay={0.2}><p className="sec-lead">{COPY.lead}</p></FadeIn>
          <FadeIn delay={0.3} className="contact-act">
            <Magnetic strength={0.4}>
              <a className="cta-circle" {...book}>
                <span className="ic"><Icon name="arrow-up-right" size={26} /></span>
                {BOOKING.label}
              </a>
            </Magnetic>
            <Button variant="outline" size="lg" as="a" href={mail}>{COPY.email}</Button>
          </FadeIn>
        </div>
        <FadeIn delay={0.15} className="gl gl-gold">
          <div className="contact-card">
            <Row icon="phone"><PhoneNumbers /></Row>
            <Row icon="mail" href={mail}><span>{CONTACT.mail}</span></Row>
            <Row icon="map-pin"><span>{CONTACT.addr}</span></Row>
            <div className="contact-note"><i className="hex-dot live" aria-hidden="true"></i>{COPY.note}</div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

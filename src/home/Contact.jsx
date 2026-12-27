/* "Move first." — the closing call to action with contact details. */
import { Button } from '../components/Button.jsx';
import { FadeIn, Magnetic } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { PhoneNumbers } from '../components/PhoneNumbers.jsx';
import { SectionLabel } from '../components/SectionHead.jsx';
import { CONTACT } from '../content/site.js';

const Row = ({ icon, href, children }) => {
  const Tag = href ? 'a' : 'div';
  return <Tag className="contact-row" href={href}><span className="contact-ic"><Icon name={icon} size={16} /></span>{children}</Tag>;
};

export function Contact({ onBook }) {
  return (
    <section id="contact" data-hud="Contact" className="sec">
      <div className="halo" aria-hidden="true"></div>
      <div className="fs-wrap contact-grid">
        <div className="contact-copy">
          <FadeIn><SectionLabel>Contact Us For A Quick Demo</SectionLabel></FadeIn>
          <h2 className="cta-h1">
            <span className="ht-line"><FadeIn as="span" className="cta-w txt-stroke-gold">Move</FadeIn></span>
            <span className="ht-line"><FadeIn as="span" delay={0.12} className="cta-w text-gradient-gold">first.</FadeIn></span>
          </h2>
          <FadeIn delay={0.2}>
            <p className="sec-lead">
              Tell us where your operation loses money, time, or accuracy — we&rsquo;ll show you
              exactly what AI can recover, in a 30-minute demo.
            </p>
          </FadeIn>
          <FadeIn delay={0.3} className="contact-act">
            <Magnetic strength={0.4}>
              <button className="cta-circle" onClick={onBook}>
                <span className="ic"><Icon name="arrow-up-right" size={26} /></span>
                Book a demo
              </button>
            </Magnetic>
            <Button variant="outline" size="lg" as="a" href={`mailto:${CONTACT.mail}`}>Email us</Button>
          </FadeIn>
        </div>
        <FadeIn delay={0.15} className="gl gl-gold">
          <div className="contact-card">
            <Row icon="phone"><PhoneNumbers /></Row>
            <Row icon="mail" href={`mailto:${CONTACT.mail}`}><span>{CONTACT.mail}</span></Row>
            <Row icon="map-pin"><span>{CONTACT.addr}</span></Row>
            <div className="contact-note"><i className="hex-dot live" aria-hidden="true"></i>RESPONSE WITHIN ONE BUSINESS DAY</div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

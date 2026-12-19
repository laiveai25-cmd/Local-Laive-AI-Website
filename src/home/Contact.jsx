/* "Move first." — the closing call to action with contact details. */
import { Button } from '../components/Button.jsx';
import { FadeIn, Magnetic } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { SectionLabel } from '../components/SectionLabel.jsx';
import { CONTACT } from '../content/site.js';

const ROWS = [
  ['phone', CONTACT.phone],
  ['mail', CONTACT.mail],
  ['map-pin', CONTACT.addr],
];

export function Contact({ onBook }) {
  return (
    <section id="contact" data-hud="CONTACT" data-screen-label="Contact" style={{ padding: 'var(--section-y) 0 calc(var(--section-y) * 0.7)', scrollMarginTop: 70, position: 'relative', overflow: 'hidden' }}>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--grad-halo)', opacity: 0.5 }}></div>
      <div className="fs-wrap contact-grid" style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 'clamp(34px, 5vw, 80px)', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <FadeIn><SectionLabel>Contact Us For A Quick Demo</SectionLabel></FadeIn>
          <h2 className="cta-h1">
            <span className="ht-line"><FadeIn as="span" style={{ display: 'inline-block' }} className="txt-stroke-gold">Move</FadeIn></span>
            <span className="ht-line"><FadeIn as="span" delay={0.12} style={{ display: 'inline-block' }} className="text-gradient-gold">first.</FadeIn></span>
          </h2>
          <FadeIn delay={0.2}>
            <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.65, color: 'var(--text-muted)', maxWidth: 520 }}>
              Tell us where your operation loses money, time, or accuracy — we&rsquo;ll show you
              exactly what AI can recover, in a 30-minute demo.
            </p>
          </FadeIn>
          <FadeIn delay={0.3} style={{ display: 'flex', gap: 26, alignItems: 'center', flexWrap: 'wrap' }}>
            <Magnetic strength={0.4}>
              <button className="cta-circle" onClick={onBook}>
                <span className="ic" style={{ display: 'inline-flex' }}><Icon name="arrow-up-right" size={26} /></span>
                Book a demo
              </button>
            </Magnetic>
            <Button variant="outline" size="lg" as="a" href={`mailto:${CONTACT.mail}`}>Email us</Button>
          </FadeIn>
        </div>
        <FadeIn delay={0.15} className="gl gl-gold" style={{ borderRadius: 28 }}>
          <div style={{ padding: 'clamp(26px, 3vw, 40px)', display: 'flex', flexDirection: 'column', gap: 20 }}>
            {ROWS.map(([ic, t]) => (
              <div key={t} className="contact-row">
                <span style={{ width: 40, height: 44, flex: '0 0 auto', display: 'grid', placeItems: 'center', clipPath: 'var(--hex-clip)', background: 'var(--accent-soft)', border: '1px solid var(--border)', color: 'var(--accent)' }}>
                  <Icon name={ic} size={16} />
                </span>
                <span style={{ fontSize: 14.5, lineHeight: 1.5 }}>{t}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18, display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.14em', color: 'var(--text-muted)' }}>
              <i className="demo-dot live" aria-hidden="true" style={{ flex: '0 0 auto' }}></i>
              RESPONSE WITHIN ONE BUSINESS DAY
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

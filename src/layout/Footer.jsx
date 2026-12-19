/* Site footer: brand, Instagram, navigation, contact and the large hover wordmark. */
import { Icon } from '../components/Icon.jsx';
import { Logo } from '../components/Logo.jsx';
import { CONTACT, NAV_LINKS } from '../content/site.js';

const linkStyle = { fontFamily: 'var(--font-body)', fontSize: 14, letterSpacing: 0, width: 'fit-content' };
const headStyle = { fontFamily: 'var(--font-mono)', fontSize: 10.5, letterSpacing: '0.22em', color: 'var(--text-subtle)' };

export function Footer() {
  const year = new Date().getFullYear(); // one text run below: split runs shift glyphs by sub-pixels
  return (
    <footer data-screen-label="Footer" style={{ borderTop: '1px solid var(--border)', background: 'var(--ink-950)', overflow: 'hidden' }}>
      <div className="fs-wrap" style={{ padding: 'clamp(40px, 6vh, 64px) clamp(22px, 4.5vw, 64px) 0', display: 'flex', justifyContent: 'space-between', gap: 30, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 320 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Logo kind="mark" size={30} />
            <Logo kind="wordmark" size={62} />
          </span>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: 'var(--text-muted)' }}>
            Built to help you lead. Powered by data. Driven by AI.
          </p>
          <a href={CONTACT.instagram.url} target="_blank" rel="noopener noreferrer" aria-label="Laive AI on Instagram"
            className="ig-badge-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 12, width: 'fit-content' }}>
            <span className="ig-badge">
              <Icon name="instagram" size={22} />
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, letterSpacing: '0.08em', color: 'var(--gold-100)' }}>{CONTACT.instagram.handle}</span>
          </a>
        </div>
        <div style={{ display: 'flex', gap: 'clamp(40px, 6vw, 100px)', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={headStyle}>EXPLORE</span>
            {NAV_LINKS.map(([l, h]) => (
              <a key={l} href={h} className="navlink" style={linkStyle}>{l}</a>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={headStyle}>CONTACT</span>
            <a href={`mailto:${CONTACT.mail}`} className="navlink" style={linkStyle}>{CONTACT.mail}</a>
            <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>{CONTACT.phone}</span>
            <span style={{ fontSize: 13, color: 'var(--text-subtle)', maxWidth: 240, lineHeight: 1.6 }}>{CONTACT.addr}</span>
          </div>
        </div>
      </div>
      <div className="foot-word-wrap">
        <a href="#top" className="foot-word" aria-label="Back to top">LAIVE&nbsp;AI</a>
      </div>
      <div className="fs-wrap" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 'clamp(26px, 4vh, 44px)', padding: '20px clamp(22px, 4.5vw, 64px) 24px', display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.12em', color: 'var(--text-subtle)' }}>
        <span>{`© ${year} LAIVE AI — ${CONTACT.footerAddress}`}</span>
        <span>OUTCOME AS A SERVICE</span>
        <span>LAIVEAI.COM</span>
      </div>
    </footer>
  );
}

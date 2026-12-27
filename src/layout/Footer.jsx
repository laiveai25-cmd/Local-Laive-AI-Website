/* Site footer: brand, Instagram, navigation, contact and the large hover wordmark. */
import { Icon } from '../components/Icon.jsx';
import { Logo } from '../components/Logo.jsx';
import { PhoneNumbers } from '../components/PhoneNumbers.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { CONTACT, NAV_LINKS, PROMISE, TAGLINE, TAGLINE_NOTE } from '../content/site.js';

/** 2027 from launch (the owner's choice); it moves on by itself from 2028. */
const copyright = () => `© ${Math.max(2027, new Date().getFullYear())} LAIVE AI`;

export function Footer() {
  return (
    <footer className="foot">
      <div className="fs-wrap foot-top">
        <div className="foot-brand">
          <span className="foot-logo"><Logo height={30} lazy /><Logo kind="wordmark" height={26.04} lazy /></span>
          <p>{PROMISE}</p>
          <p className="foot-tag"><b>{TAGLINE}</b>{TAGLINE_NOTE}</p>
          <a href={CONTACT.instagram.url} target="_blank" rel="noopener noreferrer" aria-label="Laive AI on Instagram" className="ig-badge-link">
            <span className="ig-badge"><Icon name="instagram" size={22} /></span>
            <span>{CONTACT.instagram.handle}</span>
          </a>
        </div>
        <div className="foot-cols">
          <div className="foot-col">
            <h3>EXPLORE</h3>
            {NAV_LINKS.map(([l, h]) => <a key={l} href={h} className="navlink">{l}</a>)}
          </div>
          <div className="foot-col">
            <h3>CONTACT</h3>
            <a href={`mailto:${CONTACT.mail}`} className="navlink">{CONTACT.mail}</a>
            <PhoneNumbers />
            <span className="foot-addr">{CONTACT.addr}</span>
          </div>
        </div>
      </div>
      <div className="foot-word-wrap">
        <a href="#top" className="foot-word" aria-label="Back to top">LAIVE&nbsp;AI</a>
      </div>
      <div className="fs-wrap foot-end">
        {/* the page is written at build time: the year is set again when it opens, so it never goes stale */}
        <span suppressHydrationWarning ref={(el) => { if (el) el.textContent = copyright(); }}>{copyright()}</span>
        <span>{TAGLINE.toUpperCase()}</span>
        <ThemeToggle labelled />
      </div>
    </footer>
  );
}

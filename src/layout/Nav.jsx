/* Top bar, full-screen menu, the back-to-the-top button and, on phones and tablets, the bar at the bottom.
   Phones: the top bar keeps the logo and the light/dark switch; the menu, the section you
   are in and "Book a demo" sit in the bottom bar, within reach of a thumb. */
import { Magnetic, Scramble } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { IconButton } from '../components/IconButton.jsx';
import { Logo } from '../components/Logo.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { BOOKING, CONTACT, NAV_LINKS, TO_TOP } from '../content/site.js';
import { useActiveSection, useOverlay } from '../lib/hooks.js';
import { useScrolledPast } from '../lib/scroll.js';
import { BookButton, useBookLink } from './BookLink.jsx';
import { SectionLink } from './SectionLink.jsx';

export function Nav() {
  const scrolled = useScrolledPast(() => 40);
  return (
    <header className={'fs-nav' + (scrolled ? ' scrolled' : '')}>
      <div className="fs-nav-bg" aria-hidden="true"></div>
      <SectionLink to="#top" className="nav-brand" aria-label="Laive AI, top of the page"><Logo height={30} alt="" />LAIVE&nbsp;AI</SectionLink>
      <nav className="nav-links" aria-label="Main">
        {NAV_LINKS.map(([l, h]) => (
          <SectionLink key={l} to={h} className="navlink"><Scramble text={l.toUpperCase()} /></SectionLink>
        ))}
      </nav>
      <div className="nav-end">
        <ThemeToggle />
        <Magnetic strength={0.08} className="nav-book">
          <BookButton size="sm" iconRight={<Icon name="arrow-right" size={14} />} />
        </Magnetic>
      </div>
    </header>
  );
}

export function Menu({ open, onClose }) {
  const box = useOverlay(open, onClose);
  if (!open) return null;
  return (
    <div className="menu-veil" ref={box} role="dialog" aria-modal="true" aria-label="Menu">
      <IconButton icon="x" size={18} label="Close menu" className="menu-close" onClick={onClose} />
      <nav aria-label="Main">
        {NAV_LINKS.map(([l, h], i) => (
          <SectionLink key={l} to={h} className="menu-link" style={{ '--d': `${0.06 + i * 0.07}s` }} onClick={onClose}>
            <span className="idx" aria-hidden="true">0{i + 1}</span>{l}
          </SectionLink>
        ))}
      </nav>
      <div className="menu-foot">
        <BookButton iconRight={<Icon name="arrow-right" size={15} />} />
        <a href={`mailto:${CONTACT.mail}`}>{CONTACT.mail}</a>
        <ThemeToggle labelled />
      </div>
    </div>
  );
}

/** Bottom right corner, once the first screen has gone by; on phones above the bottom bar. */
export function ToTop() {
  const past = useScrolledPast(() => window.innerHeight * 0.9);
  return <a href="#top" className={'icon-btn to-top' + (past ? ' on' : '')} aria-label={TO_TOP} title={TO_TOP} inert={!past}><Icon name="arrow-up" size={18} /></a>;
}

/** The bar at the bottom of phones and tablets (shown by CSS up to 940px). On the first screen,
    which has its own gold button, its booking button stays quiet. */
export function Dock({ onMenu }) {
  const { name } = useActiveSection();
  const book = useBookLink();
  const past = useScrolledPast(() => window.innerHeight * 0.5);
  return (
    <nav className={'fs-dock' + (past ? '' : ' dock-first')} aria-label="Quick actions">
      <button type="button" className="dock-menu" onClick={onMenu} aria-label="Open menu">
        <Icon name="menu" size={17} /><span className="dock-name">{past ? name : 'Menu'}</span>
      </button>
      <a className="dock-cta" {...book}>{BOOKING.label}<Icon name="arrow-up-right" size={14} /></a>
    </nav>
  );
}

/* Top bar, full-screen menu and, on phones and tablets, the bar at the bottom.
   Phones: the top bar keeps the logo and the light/dark switch; the menu, the section you
   are in and "Book a demo" sit in the bottom bar, within reach of a thumb. */
import { Button } from '../components/Button.jsx';
import { Magnetic, Scramble } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { IconButton } from '../components/IconButton.jsx';
import { Logo } from '../components/Logo.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { CONTACT, NAV_LINKS } from '../content/site.js';
import { useActiveSection, useOverlay } from '../lib/hooks.js';
import { useScrolledPast } from '../lib/scroll.js';

export function Nav({ onBook }) {
  const scrolled = useScrolledPast(() => 40);
  return (
    <header className={'fs-nav' + (scrolled ? ' scrolled' : '')}>
      <div className="fs-nav-bg" aria-hidden="true"></div>
      <a href="#top" className="nav-brand"><Logo height={30} />LAIVE&nbsp;AI</a>
      <nav className="nav-links">
        {NAV_LINKS.map(([l, h]) => (
          <a key={l} href={h} className="navlink"><Scramble text={l.toUpperCase()} /></a>
        ))}
      </nav>
      <div className="nav-end">
        <ThemeToggle />
        <Magnetic strength={0.08} className="nav-book">
          <Button size="sm" onClick={onBook} iconRight={<Icon name="arrow-right" size={14} />}>Book a demo</Button>
        </Magnetic>
      </div>
    </header>
  );
}

export function Menu({ open, onClose, onBook }) {
  useOverlay(open, onClose);
  if (!open) return null;
  return (
    <div className="menu-veil" role="dialog" aria-modal="true" aria-label="Menu">
      <IconButton icon="x" size={18} label="Close menu" className="menu-close" onClick={onClose} />
      <nav>
        {NAV_LINKS.map(([l, h], i) => (
          <a key={l} href={h} className="menu-link" style={{ '--d': `${0.06 + i * 0.07}s` }} onClick={onClose}>
            <span className="idx">0{i + 1}</span>{l}
          </a>
        ))}
      </nav>
      <div className="menu-foot">
        <Button onClick={() => { onClose(); onBook(); }} iconRight={<Icon name="arrow-right" size={15} />}>Book a demo</Button>
        <a href={`mailto:${CONTACT.mail}`}>{CONTACT.mail}</a>
        <ThemeToggle labelled />
      </div>
    </div>
  );
}

/** The bar at the bottom of phones and tablets (shown by CSS up to 940px). On the first screen,
    which has its own gold button, its booking button stays quiet. */
export function Dock({ on, onBook, onMenu }) {
  const { name } = useActiveSection();
  const past = useScrolledPast(() => window.innerHeight * 0.5);
  return (
    <nav className={'fs-dock' + (on ? ' on' : '') + (past ? '' : ' dock-first')} aria-label="Quick actions">
      <button type="button" className="dock-menu" onClick={onMenu} aria-label="Open menu">
        <Icon name="menu" size={17} /><span className="dock-name">{past ? name : 'Menu'}</span>
      </button>
      <button type="button" className="dock-cta" onClick={onBook}>Book a demo<Icon name="arrow-up-right" size={14} /></button>
    </nav>
  );
}

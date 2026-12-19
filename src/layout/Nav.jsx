/* Top navigation, full-screen menu (mobile) and the mobile quick-action dock. */
import { useRef, useState } from 'react';
import { Button } from '../components/Button.jsx';
import { Magnetic, Scramble } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { Logo } from '../components/Logo.jsx';
import { CONTACT, NAV_LINKS } from '../content/site.js';
import { useActiveSection, useOverlay } from '../lib/hooks.js';
import { useScrollFrame } from '../lib/scroll.js';

export function Nav({ onBook, onMenu }) {
  const [scrolled, setScrolled] = useState(false);
  const sRef = useRef(false);
  useScrollFrame((y, v, raw) => {
    const on = raw > 40;
    if (on !== sRef.current) { sRef.current = on; setScrolled(on); }
  });
  return (
    <header className={'fs-nav' + (scrolled ? ' scrolled' : '')}>
      <div className="fs-nav-bg" aria-hidden="true"></div>
      <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Logo kind="mark" size={30} />
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '0.1em', color: 'var(--text-strong)' }}>LAIVE&nbsp;AI</span>
      </a>
      <nav className="nav-links">
        {NAV_LINKS.map(([l, h]) => (
          <a key={l} href={h} className="navlink"><Scramble text={l.toUpperCase()} /></a>
        ))}
      </nav>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Magnetic strength={0.25}>
          <Button size="sm" onClick={onBook} iconRight={<Icon name="arrow-right" size={14} />}>Book a demo</Button>
        </Magnetic>
        <button className="nav-menu-btn" onClick={onMenu} aria-label="Open menu" style={{
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 99, width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
          color: 'var(--text)', cursor: 'pointer',
        }}>
          <Icon name="menu" size={17} />
        </button>
      </div>
    </header>
  );
}

export function Menu({ open, onClose, onBook }) {
  useOverlay(open, onClose);
  if (!open) return null;
  return (
    <div className="menu-veil" role="dialog" aria-modal="true" aria-label="Menu">
      <button onClick={onClose} aria-label="Close menu" style={{
        position: 'absolute', top: 20, right: 22, width: 44, height: 44, borderRadius: 99,
        background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)',
        display: 'grid', placeItems: 'center', color: 'var(--text)', cursor: 'pointer',
      }}>
        <Icon name="x" size={18} />
      </button>
      <nav style={{ display: 'flex', flexDirection: 'column' }}>
        {NAV_LINKS.map(([l, h], i) => (
          <a key={l} href={h} className="menu-link" style={{ '--d': `${0.06 + i * 0.07}s` }} onClick={onClose}>
            <span className="idx">0{i + 1}</span>{l}
          </a>
        ))}
      </nav>
      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center', marginTop: 38 }}>
        <Button onClick={() => { onClose(); onBook(); }} iconRight={<Icon name="arrow-right" size={15} />}>Book a demo</Button>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '0.12em', color: 'var(--text-muted)' }}>{CONTACT.mail}</span>
      </div>
    </div>
  );
}

/* Glass quick-bar for phones and tablets (<940px, shown via CSS): menu, live
   section readout and the booking button. Slides in after half a screen of scroll. */
export function Dock({ onBook, onMenu }) {
  const sec = useActiveSection();
  const [on, setOn] = useState(false);
  const onRef = useRef(false);
  useScrollFrame((y, v, raw) => {
    const show = raw > window.innerHeight * 0.5;
    if (show !== onRef.current) { onRef.current = show; setOn(show); }
  });
  return (
    <nav className={'fs-dock' + (on ? ' on' : '')} aria-label="Quick actions">
      <button className="dock-btn" onClick={onMenu} aria-label="Open menu"><Icon name="menu" size={16} /></button>
      <div className="dock-hud" aria-hidden="true">
        <span className="dock-idx">{String(sec.i).padStart(2, '0')}</span>
        <span className="dock-name">{sec.name}</span>
      </div>
      <button className="dock-cta" onClick={onBook}>Book a demo<Icon name="arrow-up-right" size={14} /></button>
    </nav>
  );
}

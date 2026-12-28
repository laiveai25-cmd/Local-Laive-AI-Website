/* What every page has around its own sections: gold particles, top bar, menu, bottom bar on phones,
   footer, the booking window and the small effects. A page is <PageShell>its sections</PageShell>. */
import { useCallback, useState } from 'react';
import { Cursor, Grain, ScrollProgress, SectionHud } from '../components/effects.jsx';
import { ParticleField } from '../components/ParticleField.jsx';
import { MOTION, SETTINGS } from '../lib/settings.js';
import { OpenBooking } from './BookLink.jsx';
import { BookingModal } from './Booking.jsx';
import { Footer } from './Footer.jsx';
import { Dock, Menu, Nav, ToTop } from './Nav.jsx';
import { OnHome } from './SectionLink.jsx';

/** home: true on the home page only; it decides whether the menu jumps down the page or goes to it. */
export function PageShell({ home = false, children }) {
  const [open, setOpen] = useState(null);                      // null, 'menu' or 'booking'
  const book = useCallback(() => setOpen('booking'), []);
  const menu = useCallback(() => setOpen('menu'), []);
  const close = useCallback(() => setOpen(null), []);
  return (
    <OnHome value={home}>
      <OpenBooking value={book}>
        <div data-motion={MOTION ? 'on' : 'off'} style={{ '--mo': MOTION || 1, '--lgi': SETTINGS.glass }}>
          <a href="#main" className="skip-link">Skip to content</a>
          <ParticleField />
          <Nav />
          <Menu open={open === 'menu'} onClose={close} />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer />
          <BookingModal open={open === 'booking'} onClose={close} />
          <Cursor enabled={SETTINGS.cursor && MOTION !== 0} />
          <Grain enabled={SETTINGS.grain} />
          <ScrollProgress />
          <SectionHud />
          <ToTop />
          <Dock onMenu={menu} />
        </div>
      </OpenBooking>
    </OnHome>
  );
}

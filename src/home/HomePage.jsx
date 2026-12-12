/* laiveai.com home page: the sections in order, plus the site chrome around them. */
import { useCallback, useState } from 'react';
import { Cursor, Grain, ScrollProgress, SectionHud } from '../components/effects.jsx';
import { Ticker } from '../components/Ticker.jsx';
import { BookingModal } from '../layout/Booking.jsx';
import { Footer } from '../layout/Footer.jsx';
import { Dock, Menu, Nav } from '../layout/Nav.jsx';
import { MOTION, SETTINGS } from '../lib/settings.js';
import { Clients } from './Clients.jsx';
import { Contact } from './Contact.jsx';
import { Hero, Preloader } from './Hero.jsx';
import { Numbers } from './Numbers.jsx';
import { Partners } from './Partners.jsx';
import { Process } from './Process.jsx';
import { Products } from './Products.jsx';
import { Quote } from './Quote.jsx';
import { Testimonials } from './Testimonials.jsx';
import { Why } from './Why.jsx';

export function HomePage() {
  const [intro, setIntro] = useState({ revealed: false, gone: false });
  const [booking, setBooking] = useState(false);
  const [menu, setMenu] = useState(false);

  const openBooking = useCallback(() => setBooking(true), []);
  const closeBooking = useCallback(() => setBooking(false), []);
  const openMenu = useCallback(() => setMenu(true), []);
  const closeMenu = useCallback(() => setMenu(false), []);
  const onReveal = useCallback(() => setIntro((s) => ({ ...s, revealed: true })), []);
  const onGone = useCallback(() => setIntro((s) => ({ ...s, gone: true })), []);

  return (
    <div
      data-motion={MOTION ? 'on' : 'off'}
      style={{ '--mo': MOTION || 1, '--lgi': SETTINGS.glass, background: 'var(--ink-950)', minHeight: '100vh' }}>
      <Nav onBook={openBooking} onMenu={openMenu} />
      <Menu open={menu} onClose={closeMenu} onBook={openBooking} />
      <main>
        <Hero introDone={intro.revealed} onBook={openBooking} particles={SETTINGS.particles} speed={MOTION} />
        <Ticker items={['The products that make it happen']} solo ariaLabel="Laive AI outcomes" />
        <Products onBook={openBooking} />
        <Why />
        <Numbers />
        <Process />
        <Clients />
        <Partners />
        <Quote />
        <Testimonials />
        <Contact onBook={openBooking} />
      </main>
      <Footer />
      <BookingModal open={booking} onClose={closeBooking} />
      <Cursor enabled={SETTINGS.cursor && MOTION !== 0} />
      <Grain enabled={SETTINGS.grain} />
      <ScrollProgress />
      <SectionHud />
      <Dock onBook={openBooking} onMenu={openMenu} />
      {!intro.gone && <Preloader onReveal={onReveal} onGone={onGone} />}
    </div>
  );
}

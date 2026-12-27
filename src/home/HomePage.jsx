/* laiveai.com home page: the sections in order, plus the site chrome around them. */
import { useCallback, useState } from 'react';
import { Cursor, Grain, ScrollProgress, SectionHud } from '../components/effects.jsx';
import { ParticleField } from '../components/ParticleField.jsx';
import { WordBand } from '../components/Ticker.jsx';
import { BookingModal } from '../layout/Booking.jsx';
import { Footer } from '../layout/Footer.jsx';
import { Dock, Menu, Nav } from '../layout/Nav.jsx';
import { TAGLINE } from '../content/site.js';
import { MOTION, SETTINGS } from '../lib/settings.js';
import { Clients } from './Clients.jsx';
import { Contact } from './Contact.jsx';
import { Hero } from './Hero.jsx';
import { Numbers } from './Numbers.jsx';
import { Partners } from './Partners.jsx';
import { Preloader } from './Preloader.jsx';
import { Process } from './Process.jsx';
import { Quote } from './Quote.jsx';
import { Services } from './services/Services.jsx';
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
      style={{ '--mo': MOTION || 1, '--lgi': SETTINGS.glass }}>
      <ParticleField />
      <Nav onBook={openBooking} />
      <Menu open={menu} onClose={closeMenu} onBook={openBooking} />
      <main>
        <Hero introDone={intro.revealed} onBook={openBooking} />
        <WordBand>{TAGLINE}</WordBand>
        <Services onBook={openBooking} />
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
      <Dock on={intro.revealed} onBook={openBooking} onMenu={openMenu} />
      {!intro.gone && <Preloader onReveal={onReveal} onGone={onGone} />}
    </div>
  );
}

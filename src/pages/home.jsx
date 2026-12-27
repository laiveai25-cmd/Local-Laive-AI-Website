/* laiveai.com home page: its sections, in order. */
import { WordBand } from '../components/Ticker.jsx';
import { TAGLINE } from '../content/site.js';
import { Clients } from '../home/Clients.jsx';
import { Contact } from '../home/Contact.jsx';
import { Hero } from '../home/Hero.jsx';
import { Numbers } from '../home/Numbers.jsx';
import { Partners } from '../home/Partners.jsx';
import { Process } from '../home/Process.jsx';
import { Quote } from '../home/Quote.jsx';
import { Services } from '../home/services/Services.jsx';
import { Testimonials } from '../home/Testimonials.jsx';
import { Why } from '../home/Why.jsx';
import { PageShell } from '../layout/PageShell.jsx';

export function Page() {
  return (
    <PageShell home>
      <Hero />
      <WordBand>{TAGLINE}</WordBand>
      <Services />
      <Why />
      <Numbers />
      <Process />
      <Clients />
      <Partners />
      <Quote />
      <Testimonials />
      <Contact />
    </PageShell>
  );
}

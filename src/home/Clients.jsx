/* "Some of our clients": logos that slide by and stop while the pointer is on them. */
import { FadeIn } from '../components/effects.jsx';
import { SectionHead } from '../components/SectionHead.jsx';
import { CLIENTS, clientLogo } from '../content/home.js';
import { useMarquee } from '../lib/marquee.js';

export function Clients() {
  const [track, hold] = useMarquee({ speed: 55 });
  return (
    <section id="clients" data-hud="Clients" className="sec">
      <div className="fs-wrap">
        <SectionHead label="Some of Our Clients">Teams that already moved first</SectionHead>
      </div>
      <FadeIn delay={0.14} className="cl-strip">
        <div className="cl-marquee" onMouseEnter={() => hold(true)} onMouseLeave={() => hold(false)} onTouchEnd={() => hold(false)}>
          <div className="cl-track" ref={track}>
            {[0, 1].map((half) => CLIENTS.map(([slug, name]) => (
              <div className="cl-chip" key={half + slug} aria-hidden={half === 1 || undefined}>
                <img src={clientLogo(slug)} alt={half ? '' : name} loading="lazy" />
              </div>
            )))}
          </div>
        </div>
      </FadeIn>
    </section>
  );
}

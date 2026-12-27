/* "Why choose Laive AI": four liquid-glass cards that tilt toward the pointer. */
import { FadeIn } from '../components/effects.jsx';
import { Icon } from '../components/Icon.jsx';
import { SectionHead } from '../components/SectionHead.jsx';
import { REASONS } from '../content/home.js';
import { MOTION } from '../lib/settings.js';

const MAX_TILT = 9; // degrees

function tilt(e) {
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  el.style.setProperty('--mx', `${x}px`);
  el.style.setProperty('--my', `${y}px`);
  if (!MOTION) return;
  el.style.setProperty('--ry', `${((x / r.width - 0.5) * 2 * MAX_TILT).toFixed(2)}deg`);
  el.style.setProperty('--rx', `${((0.5 - y / r.height) * 2 * MAX_TILT).toFixed(2)}deg`);
}
function settle(e) {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
}

export function Why() {
  return (
    <section id="why" data-hud="Why Laive AI" className="sec">
      <div className="fs-wrap">
        <SectionHead centred label="Why Choose Laive AI">
          The right AI to help you <span className="text-gradient-gold">dominate your industry</span>
        </SectionHead>
        <div className="why-grid">
          {REASONS.map((r, i) => (
            <FadeIn key={r.i} delay={i * 0.07} className="fill">
              <div className="spot" onMouseMove={tilt} onMouseLeave={settle} data-cursor="label" data-cursor-label={r.i}>
                <div className="spot-in">
                  <div className="spot-row">
                    <span className="spot-ic"><Icon name={r.icon} size={22} /></span>
                    <span className="spot-num">{r.i}</span>
                  </div>
                  <h3 className="spot-title">{r.title}</h3>
                  <p className="spot-text">{r.text}</p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

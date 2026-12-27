import { useMarquee } from '../lib/marquee.js';

/** One word across the full width of the page. */
export const WordBand = ({ children }) => <div className="word-band">{children}</div>;

/** A thin band of names that slides by, a little faster while the page is scrolled. */
export function Ticker({ items, label }) {
  const [track] = useMarquee({ speed: 33, push: 0.5 });
  return (
    <div className="tick" aria-label={label} role="marquee">
      <div className="tick-track" ref={track}>
        {[0, 1].map((half) => (
          <div key={half} className="tick-half" aria-hidden={half === 1}>
            {items.map((it, k) => <span key={k} className="tick-item">{it}<i className="tick-hex" aria-hidden="true"></i></span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

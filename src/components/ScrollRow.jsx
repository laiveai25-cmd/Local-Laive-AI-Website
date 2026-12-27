import { useEffect, useRef } from 'react';
import { FadeIn } from './effects.jsx';
import { scrollRow } from '../lib/scroll-row.js';

/** Cards side by side in a row that scrolls sideways, with a gold scroll bar and a slow drift
    (lib/scroll-row.js, styles/scroll-row.css). label: what a screen reader calls the row. */
export function ScrollRow({ items, itemKey, label, children }) {
  const row = useRef(null), bar = useRef(null);
  useEffect(() => scrollRow(row.current, bar.current), []);
  return (
    <FadeIn>
      <div className="scroll-row" ref={row} tabIndex={0} role="region" aria-label={`${label}, scroll sideways`}>
        {items.map((item) => <div key={itemKey(item)} className="scroll-item">{children(item)}</div>)}
      </div>
      <div className="scroll-bar" ref={bar} aria-hidden="true"><i className="scroll-thumb"></i></div>
    </FadeIn>
  );
}

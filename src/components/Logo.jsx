import { BRAND_ASSETS } from '../content/site.js';

/**
 * Laive AI brand image. Always the real asset — never redrawn.
 * kind: "mark" (gold hexagon mark) | "wordmark" (gold LAIVE AI lettering)
 * size: height in px for the mark; the wordmark is drawn at 0.42 × size.
 */
export function Logo({ kind = 'mark', size = 64, alt = 'Laive AI', style = {}, ...rest }) {
  const isWordmark = kind === 'wordmark';
  return (
    <img
      src={isWordmark ? BRAND_ASSETS.wordmark : BRAND_ASSETS.mark}
      alt={alt}
      draggable={false}
      style={{
        height: isWordmark ? size * 0.42 : size,
        width: 'auto',
        display: 'block',
        userSelect: 'none',
        filter: 'none',
        ...style,
      }}
      {...rest}
    />
  );
}

import { BRAND_ASSETS } from '../content/site.js';

/** The Laive AI brand image. Always the real file, never redrawn.
    kind: "mark" (gold hexagon) or "wordmark" (gold LAIVE AI lettering); height in px. `lazy` for logos far down the page. */
export function Logo({ kind = 'mark', height, alt = 'Laive AI', lazy = false }) {
  const { src, ratio } = BRAND_ASSETS[kind];
  return <img className="logo" src={src} alt={alt} draggable={false} loading={lazy ? 'lazy' : undefined} height={height} width={Math.round(height * ratio)} style={{ height }} />;
}

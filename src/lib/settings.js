/* Site-wide look-and-feel switches.
   These were the defaults of the Claude Design "Tweaks" panel; the panel itself
   only ever appeared inside the Claude Design editor, so visitors always got
   exactly these values. Change them here. */
export const SETTINGS = {
  motion: true,     // false = all animation off (same as the old "Motion" toggle)
  speed: 1,         // animation speed multiplier
  particles: 5,     // hero particle density, 1–10
  cursor: true,     // custom gold cursor on desktop
  grain: true,      // film-grain overlay
  glass: 8,         // liquid-glass intensity, 1–10
};

/** Motion multiplier used everywhere: 0 means "no motion". */
export const MOTION = SETTINGS.motion ? SETTINGS.speed : 0;

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True when animated demos should show their final state instead of playing. */
export const motionStill = () => MOTION === 0 || prefersReducedMotion();

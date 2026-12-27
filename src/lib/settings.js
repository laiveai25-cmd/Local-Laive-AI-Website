/* Site-wide look-and-feel switches.
   These were the defaults of the Claude Design "Tweaks" panel; the panel itself
   only ever appeared inside the Claude Design editor, so visitors always got
   exactly these values. Change them here. */
export const SETTINGS = {
  motion: true,     // false = all animation off (same as the old "Motion" toggle)
  speed: 1,         // animation speed multiplier
  particles: 5,     // gold particles behind the hero: density, 1–10
  field: {          // the same particles below the hero, as a share of the hero's
    strength: 0.375, strengthInServices: 0.1875, amount: 0.5, speed: 0.6, pointer: 0.4,
    light: { strength: 0.8, strengthInServices: 0.45, amount: 0.8, speed: 0.85 },   // on paper they need more to be seen
  },
  cursor: true,     // custom gold cursor on desktop
  grain: true,      // film-grain overlay
  glass: 8,         // liquid-glass intensity, 1–10
};

/** Motion multiplier used everywhere: 0 means "no motion". */
export const MOTION = SETTINGS.motion ? SETTINGS.speed : 0;

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Phones and tablets: the layout with the bottom bar (the CSS breakpoint of the same size).
    Effects that cost battery run lighter there. */
export const onPhone = () => window.matchMedia('(max-width: 940px)').matches;

/* A visitor whose device asks for less motion can still press "Play the animation" in the
   services section. That choice is remembered; it covers that section only. */
const PLAY_KEY = 'laive-play';
let playing = false;
try { playing = localStorage.getItem(PLAY_KEY) === '1'; } catch (e) { /* private mode */ }
export const playChosen = () => playing;
export function choosePlay(on) {
  playing = on;
  try { localStorage.setItem(PLAY_KEY, on ? '1' : '0'); } catch (e) { /* lasts for this visit */ }
}

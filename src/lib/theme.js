/* Light / dark mode. The choice lives on <html data-theme="…"> so CSS can read it, and
   in localStorage so it survives a visit. The small script in each page's <head> sets
   the attribute before the first paint; everything after that goes through here. */
import { useSyncExternalStore } from 'react';
import { MOTION, prefersReducedMotion } from './settings.js';

const KEY = 'laive-theme';
const PAGE_COLOR = { dark: '#070605', light: '#FBF8F1' }; // the browser bar on phones
const subs = new Set();

export const getTheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

function apply(theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = PAGE_COLOR[theme];
  subs.forEach((fn) => fn());
}

/** Switch theme and remember it. `from` is the button pressed: the new theme opens out from it. */
export function setTheme(theme, from) {
  try { localStorage.setItem(KEY, theme); } catch (e) { /* private mode: the choice lasts for this visit */ }
  if (!document.startViewTransition || MOTION === 0 || prefersReducedMotion()) { apply(theme); return; }
  const r = from ? from.getBoundingClientRect() : { left: window.innerWidth / 2, top: 0, width: 0, height: 0 };
  const root = document.documentElement;
  root.style.setProperty('--tx', `${r.left + r.width / 2}px`);
  root.style.setProperty('--ty', `${r.top + r.height / 2}px`);
  document.startViewTransition(() => apply(theme));
}

/** The current theme, re-rendering the component when it changes. */
export function useTheme() {
  return useSyncExternalStore((fn) => { subs.add(fn); return () => subs.delete(fn); }, getTheme, () => 'dark');
}

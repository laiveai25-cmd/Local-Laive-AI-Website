/* The light/dark switch: a round icon button in the nav, a labelled row in the menu and footer. */
import { setTheme, useTheme } from '../lib/theme.js';
import { Icon } from './Icon.jsx';

export function ThemeToggle({ labelled = false }) {
  const light = useTheme() === 'light';
  const next = light ? 'dark' : 'light';
  return (
    <button type="button" role="switch" aria-checked={light} aria-label="Light mode"
      className={'icon-btn theme-btn' + (labelled ? ' theme-btn-lab' : '')}
      onClick={(e) => setTheme(next, e.currentTarget)}>
      <span className="theme-ic" aria-hidden="true">
        <Icon name="sun" size={17} />
        <Icon name="moon" size={17} />
      </span>
      {labelled && <span>{light ? 'Dark mode' : 'Light mode'}</span>}
    </button>
  );
}

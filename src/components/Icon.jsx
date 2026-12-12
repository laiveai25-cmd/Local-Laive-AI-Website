/* Icon: renders crisply, needs no network, inherits the surrounding text colour. */
import { ICON_PATHS } from './icon-paths.js';

/** Decorative by default (hidden from screen readers); pass `label` when the icon is the only content. */
export function Icon({ name = 'sparkles', size = 20, style = {}, strokeWidth = 2, label, ...rest }) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <svg
      {...a11y}
      width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round"
      style={{ display: 'inline-block', flex: '0 0 auto', ...style }}
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] || ICON_PATHS.sparkles }}
      {...rest}
    />
  );
}

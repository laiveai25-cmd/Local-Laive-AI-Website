import { Icon } from './Icon.jsx';

/** Round icon button. `label` is what a screen reader says. */
export function IconButton({ icon, size = 17, label, className = '', ...rest }) {
  return <button type="button" className={`icon-btn ${className}`} aria-label={label} {...rest}><Icon name={icon} size={size} /></button>;
}

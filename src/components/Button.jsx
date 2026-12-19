/**
 * Laive AI button. primary = 3D gold (pressable depth + glow); glass; outline.
 * as="a" renders a link with the same look.
 */
const SIZES = {
  sm: { padding: '9px 16px', fontSize: 13, gap: 8, radius: 'var(--radius-sm)' },
  md: { padding: '13px 24px', fontSize: 15, gap: 10, radius: 'var(--radius-md)' },
  lg: { padding: '17px 34px', fontSize: 17, gap: 12, radius: 'var(--radius-md)' },
};

const VARIANTS = {
  primary: {
    background: 'var(--grad-gold)',
    color: 'var(--text-on-gold)',
    boxShadow: 'var(--shadow-3d-gold)',
    borderColor: 'rgba(255,255,255,0.18)',
  },
  glass: {
    background: 'var(--glass-bg-2)',
    color: 'var(--text)',
    border: '1px solid var(--glass-border)',
    backdropFilter: 'blur(var(--glass-blur))',
    WebkitBackdropFilter: 'blur(var(--glass-blur))',
    boxShadow: 'var(--glass-shadow)',
  },
  outline: {
    background: 'transparent',
    color: 'var(--accent)',
    border: '1px solid var(--border-strong)',
  },
};

const press = (e) => { e.currentTarget.style.transform = 'translateY(1px)'; };
const release = (e) => { e.currentTarget.style.transform = 'translateY(0)'; };

export function Button({ variant = 'primary', size = 'md', as = 'button', iconRight, children, style = {}, ...rest }) {
  const s = SIZES[size] || SIZES.md;
  const base = {
    display: 'inline-flex',
    width: 'auto',
    alignItems: 'center',
    justifyContent: 'center',
    gap: s.gap,
    padding: s.padding,
    fontSize: s.fontSize,
    fontFamily: 'var(--font-heading)',
    fontWeight: 600,
    lineHeight: 1,
    letterSpacing: '0.01em',
    borderRadius: s.radius,
    border: '1px solid transparent',
    cursor: 'pointer',
    opacity: 1,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    transition: 'transform var(--dur-fast) var(--ease-out), box-shadow var(--dur-base) var(--ease-out), background var(--dur-base)',
    WebkitTapHighlightColor: 'transparent',
  };
  const El = as;
  return (
    <El
      className="laive-btn"
      disabled={as === 'button' ? false : undefined}
      style={{ ...base, ...(VARIANTS[variant] || VARIANTS.primary), ...style }}
      onMouseDown={press}
      onMouseUp={release}
      onMouseLeave={release}
      {...rest}
    >
      {children}
      {iconRight}
    </El>
  );
}

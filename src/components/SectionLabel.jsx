/** The Michroma eyebrow above section titles: uppercase, wide-tracked gold, hex bullet. */
export function SectionLabel({ children, style = {}, ...rest }) {
  return (
    <span
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 10,
        fontFamily: 'var(--font-display)',
        fontSize: 'var(--text-xs)',
        letterSpacing: 'var(--ls-label)',
        textTransform: 'uppercase',
        color: 'var(--accent)',
        ...style,
      }}
      {...rest}
    >
      <span
        aria-hidden
        style={{
          width: 9, height: 10, background: 'var(--accent)',
          clipPath: 'var(--hex-clip)', flex: '0 0 auto',
          boxShadow: '0 0 10px rgba(232,179,23,0.5)',
        }}
      />
      {children}
    </span>
  );
}

/** Laive AI button (styles/button.css). variant: primary = gold with depth, glass, outline.
    size: sm, md, lg. as="a" gives a link the same look. */
export function Button({ variant = 'primary', size = 'md', as: Tag = 'button', iconRight, children, ...rest }) {
  return <Tag className={`laive-btn btn-${variant} btn-${size}`} {...rest}>{children}{iconRight}</Tag>;
}

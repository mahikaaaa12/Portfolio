import { Link } from 'react-router-dom';

const VARIANT_CLASS = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  resume: 'btn-resume',
  contact: 'btn-contact',
  back: 'btn-back',
};

export default function Button({
  variant = 'primary',
  to,
  href,
  external = false,
  download = false,
  fullWidth = false,
  className = '',
  children,
  ...rest
}) {
  const classes = [
    'btn',
    VARIANT_CLASS[variant] || 'btn-primary',
    fullWidth ? 'btn-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    const targetProps = external
      ? { target: '_blank', rel: 'noopener noreferrer' }
      : {};
    return (
      <a
        href={href}
        className={classes}
        download={download || undefined}
        {...targetProps}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  );
}

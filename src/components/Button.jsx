import { Link } from 'react-router-dom';

export default function Button({ variant = 'primary', loading = false, disabled = false, to, className = '', children, ...rest }) {
  const cls = `btn btn-${variant}${className ? ' ' + className : ''}`;
  if (to && !disabled) return <Link className={cls} to={to} {...rest}>{children}</Link>;
  return (
    <button className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}

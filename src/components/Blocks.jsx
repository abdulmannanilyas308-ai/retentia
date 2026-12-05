import Icon from './Icon.jsx';
import Button from './Button.jsx';

export function EmptyState({ icon = 'inbox', title, message, actionLabel, to, onAction }) {
  return (
    <div className="empty card">
      <div className="empty-tile"><Icon name={icon} size={36} color="var(--primary)" /></div>
      <h3>{title}</h3>
      <p className="muted">{message}</p>
      {actionLabel && <Button to={to} onClick={onAction}>{actionLabel}</Button>}
    </div>
  );
}

export function ErrorState({ title, message, onRetry, backTo = '/' }) {
  return (
    <div className="empty card" role="alert">
      <div className="empty-tile error"><Icon name="alert" size={36} color="var(--error)" /></div>
      <h3>{title}</h3>
      <p className="muted">{message}</p>
      <div className="row">
        <Button onClick={onRetry}>Try again</Button>
        {backTo && <Button variant="secondary" to={backTo}>Go back</Button>}
      </div>
    </div>
  );
}

export function Skeleton({ rows = 4, label = 'Loading' }) {
  return (
    <div className="card skeleton-card" role="status" aria-label={label}>
      <div className="loading-line"><span className="spinner dark" aria-hidden="true" /><span>{label}</span></div>
      {Array.from({ length: rows }).map((_, i) => <div key={i} className="skeleton-row" aria-hidden="true" />)}
    </div>
  );
}

export function Banner({ icon = 'alert', tone = 'info', children }) {
  return (
    <div className={`banner banner-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={icon} size={22} />
      <div className="banner-body">{children}</div>
    </div>
  );
}

export function BackLink({ to, onClick }) {
  return <Button variant="text" className="back" to={to} onClick={onClick}><Icon name="arrowLeft" /> Back</Button>;
}

export function Pill({ status, children }) {
  const tone = status === 'At risk' ? 'risk' : status === 'Strong' ? 'strong' : 'fading';
  return <span className={`pill pill-${tone}`}><Icon name={status === 'Strong' ? 'check' : 'clock'} size={16} />{children || status}</span>;
}

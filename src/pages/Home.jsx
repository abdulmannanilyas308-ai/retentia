import { Link } from 'react-router-dom';
import { useStore, useFakeFetch } from '../store.jsx';
import { planFor, byRisk } from '../lib/schedule.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/Blocks.jsx';

const SHORTCUTS = [
  ['Graph', '/graph', 'share', 'See how well you remember each concept'],
  ['Add', '/add', 'uploadTray', 'Upload slides or add topics'],
  ['Forecast', '/forecast', 'calendar', 'See what is due in the next 7 days'],
  ['Settings', '/settings', 'sliders', 'Notifications, profile and privacy'],
];

export default function Home() {
  const { state } = useStore();
  const { status, retry } = useFakeFetch();
  const p = planFor(state);
  const risk = byRisk(p.plan)[0];

  return (
    <div className="page">
      <h1>Home</h1>
      {status === 'loading' && <Skeleton rows={2} label="Loading your plan…" />}
      {status === 'error' && <ErrorState title="Something went wrong on our side" message="This is not your fault. Try again in a minute. Your reviews are saved on this device." onRetry={retry} backTo={null} />}
      {status === 'ready' && state.concepts.length === 0 && (
        <EmptyState title="Nothing added yet" message="Upload your lecture slides and Retentia will suggest topics for you." actionLabel="Add topics" to="/add" />
      )}
      {status === 'ready' && state.concepts.length > 0 && (
        <>
          <section className="card hero" aria-labelledby="today-h">
            <div>
              <h2 id="today-h">Today</h2>
              {p.plan.length > 0 ? (
                <p className="muted">{p.plan.length} concept{p.plan.length > 1 ? 's' : ''} due · about {p.minutes} minutes</p>
              ) : p.limitReached ? (
                <p className="muted">You reached today’s limit of {state.settings.dailyLimitMin} minutes. {p.waiting} more are waiting.</p>
              ) : (
                <p className="muted">Nothing is due right now.</p>
              )}
              {risk && <p className="caption muted">Most at risk first: {risk.title} ({risk.course})</p>}
              <div className="spacer" />
              {p.plan.length > 0 || p.limitReached
                ? <Button to="/today">Start review</Button>
                : <Button to="/forecast">View forecast</Button>}
            </div>
            <div className="nodes" aria-hidden="true"><i /><i /><i /><i /></div>
          </section>
          <section className="grid-4" aria-label="Shortcuts">
            {SHORTCUTS.map(([t, to, icon, d]) => (
              <Link key={to} to={to} className="card shortcut">
                <span className="shortcut-head"><Icon name={icon} color="var(--primary)" /><h3>{t}</h3></span>
                <span className="muted caption">{d}</span>
              </Link>
            ))}
          </section>
        </>
      )}
    </div>
  );
}

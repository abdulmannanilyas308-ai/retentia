import { useNavigate } from 'react-router-dom';
import { useStore, useFakeFetch } from '../store.jsx';
import { addDays, dayLabel, niceDate, today } from '../lib/dates.js';
import Button from '../components/Button.jsx';
import { BackLink, EmptyState, ErrorState, Skeleton } from '../components/Blocks.jsx';

const short = (d, i) => (i === 0 ? 'Today' : new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short' }));

// S-14 7-day forecast: a bar chart of what is due each day, with the same numbers in a list below.
export default function Forecast() {
  const { state } = useStore();
  const { status, retry } = useFakeFetch();
  const nav = useNavigate();
  const t = today();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(t, i);
    const list = state.concepts.filter((c) => (i === 0 ? c.due <= d : c.due === d));
    return { d, i, list };
  });
  const any = days.some((x) => x.list.length > 0);
  const max = Math.max(1, ...days.map((x) => x.list.length));
  const busiest = days.reduce((a, b) => (b.list.length > a.list.length ? b : a), days[0]);
  return (
    <div className="page">
      <BackLink onClick={() => nav(-1)} />
      <h1>7-day forecast</h1>
      {status === 'loading' && <Skeleton rows={5} label="Loading your forecast…" />}
      {status === 'error' && <ErrorState title="We couldn’t load your forecast" message="Check your connection and try again." onRetry={retry} backTo="/" />}
      {status === 'ready' && !any && <EmptyState icon="calendar" title="Nothing due this week" message="Add topics from your slides and they will show up here." actionLabel="Add topics" to="/add" />}
      {status === 'ready' && any && (
        <>
          <p className="muted">Concepts due each day, so you can plan ahead.</p>
          <section className="card" aria-label="Concepts due each day">
            <p className="muted">{dayLabel(busiest.d)} is the busiest day: {busiest.list.length} concept{busiest.list.length === 1 ? '' : 's'}</p>
            <div className="chart">
              {days.map(({ d, i, list }) => (
                <div key={d} className="bar-col">
                  <strong>{list.length}</strong>
                  <div className={`bar${i === 0 ? ' today' : ''}`} style={{ height: `${Math.max(4, (list.length / max) * 220)}px` }} aria-hidden="true" />
                  <span>{short(d, i)}</span>
                </div>
              ))}
            </div>
          </section>
          <h2>Details</h2>
          <ol className="forecast">
            {days.map(({ d, list }) => (
              <li key={d} className="card fc-row">
                <div className="fc-day"><strong>{dayLabel(d)}</strong><span className="caption muted">{niceDate(d)}</span></div>
                <div className="fc-count">
                  {list.length === 0 ? <span className="muted">Nothing due</span> : <span><strong>{list.length}</strong> concept{list.length > 1 ? 's' : ''} · about {list.length * state.settings.minutesPerConcept} min</span>}
                  {list.length > 0 && <span className="caption muted">{list.map((c) => c.title).join(', ')}</span>}
                </div>
              </li>
            ))}
          </ol>
          <div className="spacer" />
          <Button to="/today">Go to Today</Button>
        </>
      )}
    </div>
  );
}

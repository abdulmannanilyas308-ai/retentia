import { useParams } from 'react-router-dom';
import { useStore, useFakeFetch } from '../store.jsx';
import { currentStrength, statusOf } from '../lib/schedule.js';
import { niceDate, today } from '../lib/dates.js';
import Button from '../components/Button.jsx';
import { BackLink, EmptyState, ErrorState, Pill, Skeleton } from '../components/Blocks.jsx';

// S-09 Node detail: one concept's retention and review history.
export default function Node() {
  const { id } = useParams();
  const { state } = useStore();
  const { status, retry } = useFakeFetch();
  const c = state.concepts.find((x) => x.id === id);
  const s = c ? currentStrength(c) : 0;

  return (
    <div className="page">
      <BackLink to="/graph" />
      {status === 'loading' && <><h1>Loading…</h1><Skeleton rows={4} label="Loading this concept…" /></>}
      {status === 'error' && <ErrorState title="Couldn’t load this concept" message="Try again, or go back to the map." onRetry={retry} backTo="/graph" />}
      {status === 'ready' && !c && <EmptyState title="We can’t find this concept" message="It may have been removed. Go back to the map to pick another one." actionLabel="Back to the map" to="/graph" />}
      {status === 'ready' && c && (
        <>
          <div><div className="row"><h1>{c.title}</h1><Pill status={statusOf(c)} /></div><p className="muted">{c.course}</p></div>
          <section className="card stack" aria-labelledby="ret-h">
            <h2 id="ret-h">Retention</h2>
            <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={s} aria-label="Retention"><div className="progress-fill" style={{ width: `${s}%` }} /></div>
            <p><strong>{s}%</strong> remembered right now</p>
            <p className="muted">Last reviewed: {niceDate(c.lastReviewed)}</p>
            <p className="muted">Next review: {c.due <= today() ? 'today' : niceDate(c.due)}</p>
          </section>
          <section className="card stack" aria-labelledby="hist-h">
            <h2 id="hist-h">Review history</h2>
            {c.history.length === 0
              ? <p className="muted">No reviews yet. Your ratings will appear here.</p>
              : <ul className="history">{[...c.history].reverse().map((h, i) => <li key={i} className="row-between"><span>{niceDate(h.date)}</span><strong>{h.rating}</strong></li>)}</ul>}
          </section>
          <div><Button to={`/review?id=${c.id}`}>Review this concept</Button></div>
        </>
      )}
    </div>
  );
}

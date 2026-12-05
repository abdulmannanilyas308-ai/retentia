import { Navigate, useNavigate } from 'react-router-dom';
import { useStore, useFakeFetch } from '../store.jsx';
import { planFor, byRisk, dueLabel } from '../lib/schedule.js';
import Button from '../components/Button.jsx';
import { BackLink, Banner, EmptyState, ErrorState, Pill, Skeleton } from '../components/Blocks.jsx';

export default function Today() {
  const { state, dispatch } = useStore();
  const { status, retry } = useFakeFetch();
  const nav = useNavigate();
  const p = planFor(state);

  if (status === 'ready' && state.concepts.length > 0 && p.totalDue === 0) return <Navigate to="/caught-up" replace />;

  const list = byRisk(p.plan);
  return (
    <div className="page">
      <BackLink to="/" />
      <div className="row-between top-row">
        <h1>Today’s plan</h1>
        {status === 'ready' && state.concepts.length > 0 && !p.limitReached && <Button to="/review" disabled={p.plan.length === 0}>Start review</Button>}
      </div>
      {status === 'loading' && <Skeleton rows={5} label="Loading today’s plan…" />}
      {status === 'error' && <ErrorState title="We couldn’t load today’s plan" message="Check your connection and try again. Your progress is saved on this device." onRetry={retry} backTo="/" />}
      {status === 'ready' && state.concepts.length === 0 && (
        <EmptyState title="No topics yet" message="Upload your lecture slides and Retentia will plan your reviews." actionLabel="Add topics" to="/add" />
      )}
      {status === 'ready' && state.concepts.length > 0 && (
        <>
          {p.limitReached ? (
            <Banner icon="clock" tone="warn">
              <strong>You reached today’s limit of {state.settings.dailyLimitMin} minutes.</strong> {p.totalDue} concept{p.totalDue > 1 ? 's are' : ' is'} still due.
              <div className="row mt">
                <Button onClick={() => { dispatch({ type: 'CONTINUE_ANYWAY' }); }}>Continue anyway</Button>
                <Button variant="secondary" onClick={() => nav('/caught-up')}>Done for today</Button>
              </div>
            </Banner>
          ) : (
            <>
              <p className="muted">{p.plan.length} concept{p.plan.length > 1 ? 's' : ''} due · about {p.minutes} minutes · most at risk first</p>
              {p.waiting > 0 && <p className="caption muted">{p.waiting} more are due. They fit tomorrow’s plan because of your daily limit.</p>}
              <ul className="plan-list">
                {list.map((c) => (
                  <li key={c.id} className="card row-item">
                    <span className="plan-text">
                      <span className="row-title">{c.title}</span>
                      <span className="caption muted">{c.course} · about {state.settings.minutesPerConcept} min</span>
                    </span>
                    <Pill status="Fading">{dueLabel(c)}</Pill>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </div>
  );
}

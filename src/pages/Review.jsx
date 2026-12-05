import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { planFor, dueList, limitCount, RATINGS } from '../lib/schedule.js';
import { today } from '../lib/dates.js';
import Button from '../components/Button.jsx';
import { useToast } from '../components/Toast.jsx';
import { BackLink, Banner } from '../components/Blocks.jsx';

const ORDER = ['Again', 'Hard', 'Good', 'Easy'];
const HINT = { Again: 'I forgot it', Hard: 'With effort', Good: 'I remembered', Easy: 'Straight away' };

export default function Review() {
  const { state, dispatch, offline } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const single = params.get('id'); // set when a concept is reviewed from its detail page
  const [queue, setQueue] = useState(() => (single && state.concepts.some((c) => c.id === single) ? [single] : planFor(state).plan.map((c) => c.id)));
  const [idx, setIdx] = useState(0);
  const [show, setShow] = useState(false);
  const [limitHit, setLimitHit] = useState(false);
  const total = queue.length;
  const concept = state.concepts.find((c) => c.id === queue[idx]);

  const rate = (rating) => {
    if (!concept || !show) return;
    const p0 = planFor(state);
    const days = RATINGS[rating].days;
    const at = idx;
    dispatch({ type: 'RATE', id: concept.id, rating, offline });
    toast.show({
      message: `Rated ${rating}. Next review in ${days} day${days > 1 ? 's' : ''}${offline ? ' (saved on this device)' : ''}.`,
      actionLabel: 'Undo', duration: 5000,
      onAction: () => { dispatch({ type: 'UNDO' }); setIdx(at); setShow(false); setLimitHit(false); nav(single ? `/review?id=${single}` : '/review'); },
    });
    if (idx + 1 < total) { setIdx(idx + 1); setShow(false); return; }
    // The last concept in the plan was rated.
    if (single) { nav(`/graph/${single}`, { replace: true }); return; }
    const remaining = p0.totalDue - 1;
    const reached = state.extendedDate !== today() && p0.doneToday + 1 >= limitCount(state.settings);
    if (reached && remaining > 0) { setLimitHit(true); setShow(false); return; }
    nav('/caught-up', { replace: true });
  };

  // Keyboard: space shows the answer, 1 to 4 rate.
  useEffect(() => {
    const onKey = (e) => {
      if (limitHit || !concept) return;
      if (e.code === 'Space' && !show) { e.preventDefault(); setShow(true); }
      else if (show && ['1', '2', '3', '4'].includes(e.key)) rate(ORDER[Number(e.key) - 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (total === 0 && !limitHit) {
    const p = planFor(state);
    return <Navigate to={p.limitReached ? '/today' : '/caught-up'} replace />;
  }

  if (limitHit) {
    const waiting = dueList(state.concepts).length;
    return (
      <div className="page">
        <h1>Review session</h1>
        <Banner icon="clock" tone="warn">
          <strong>You reached today’s limit of {state.settings.dailyLimitMin} minutes.</strong> {waiting} concept{waiting > 1 ? 's are' : ' is'} still due.
          <div className="row mt">
            <Button onClick={() => { const ids = dueList(state.concepts).map((c) => c.id); dispatch({ type: 'CONTINUE_ANYWAY' }); setQueue(ids); setIdx(0); setLimitHit(false); }}>Continue anyway</Button>
            <Button variant="secondary" onClick={() => nav('/caught-up', { replace: true })}>Done for today</Button>
          </div>
        </Banner>
      </div>
    );
  }

  const pct = Math.round((idx / total) * 100);
  return (
    <div className="page review">
      <BackLink to={single ? `/graph/${single}` : '/today'} />
      <h1>Review session</h1>
      <div className="progress-wrap">
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Session progress">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="caption muted">Concept {idx + 1} of {total}</span>
      </div>

      <section className="card prompt" aria-live="polite">
        <span className="caption muted">{concept.course}</span>
        <h2>{concept.prompt}</h2>
        {!show ? (
          <>
            <p className="muted">Try to say it in your own words before you look.</p>
            <div className="spacer" />
            <Button onClick={() => setShow(true)}>Show answer</Button>
            <span className="caption muted">or press Space</span>
          </>
        ) : (
          <>
            <div className="answer"><span className="caption muted">Answer</span><p>{concept.answer}</p></div>
            <p className="muted">How well did you remember it?</p>
            <div className="ratings" role="group" aria-label="Rate your recall">
              {ORDER.map((r, i) => (
                <button key={r} className="rate" onClick={() => rate(r)}>
                  <span className="rate-name">{i + 1} · {r}</span>
                  <span className="caption">{HINT[r]}</span>
                  <span className="caption muted">Back in {RATINGS[r].days} day{RATINGS[r].days > 1 ? 's' : ''}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

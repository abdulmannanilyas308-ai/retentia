import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store.jsx';
import Button from '../components/Button.jsx';
import Dialog from '../components/Dialog.jsx';
import { useToast } from '../components/Toast.jsx';

// S-03 Onboarding: one welcome screen, the daily study time, then a reminders permission.
export default function Onboarding() {
  const { state, dispatch } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [limit, setLimit] = useState(state.settings.dailyLimitMin);
  const [denied, setDenied] = useState(false);

  const finish = () => { dispatch({ type: 'ONBOARDED', patch: { dailyLimitMin: limit } }); nav('/', { replace: true }); };

  const start = async () => {
    let blocked = state.settings.simulateDenied;
    if (!blocked && typeof Notification !== 'undefined') {
      if (Notification.permission === 'denied') blocked = true;
      else if (Notification.permission === 'default') {
        try { if ((await Notification.requestPermission()) === 'denied') blocked = true; } catch (e) { /* the browser refused to ask */ }
      }
    }
    if (blocked) setDenied(true); else finish();
  };

  return (
    <div className="auth onboard">
      <div className="card onboard-art" aria-hidden="true">
        <svg viewBox="0 0 480 400" width="100%" height="100%">
          <g stroke="#4338CA" strokeOpacity="0.35" strokeWidth="3">
            <line x1="80" y1="260" x2="190" y2="140" /><line x1="190" y1="140" x2="330" y2="200" /><line x1="330" y1="200" x2="400" y2="110" />
            <line x1="80" y1="260" x2="250" y2="320" /><line x1="250" y1="320" x2="330" y2="200" />
          </g>
          <g fill="#4338CA">
            <circle cx="80" cy="260" r="22" fillOpacity="0.9" /><circle cx="190" cy="140" r="16" fillOpacity="0.55" /><circle cx="330" cy="200" r="28" fillOpacity="0.9" />
            <circle cx="400" cy="110" r="12" fillOpacity="0.35" /><circle cx="250" cy="320" r="18" fillOpacity="0.65" />
          </g>
        </svg>
      </div>
      <div className="stack onboard-text">
        <h1>Welcome to Retentia</h1>
        <p className="muted">Retentia shows you what you are about to forget, so you revise it just in time. Add your lecture slides and get a short review plan for every day.</p>
        <div className="field">
          <label htmlFor="limit">Daily study time</label>
          <select id="limit" value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
            <option value={12}>12 minutes</option>
            <option value={24}>24 minutes</option>
            <option value={36}>36 minutes</option>
          </select>
          <p className="caption muted">You can change this later in Settings.</p>
        </div>
        <div className="row">
          <Button onClick={start}>Get started</Button>
          <Button variant="text" onClick={finish}>Skip</Button>
        </div>
      </div>
      {denied && (
        <Dialog title="Reminders are turned off" message="Allow notifications in your browser settings to get a daily reminder. You can still use Retentia without them."
          confirmLabel="How to turn on" cancelLabel="Not now"
          onCancel={finish}
          onConfirm={() => { toast.show({ message: 'Click the lock icon next to the address bar, then set Notifications to Allow.', duration: 9000 }); finish(); }} />
      )}
    </div>
  );
}

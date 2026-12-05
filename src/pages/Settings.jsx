import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store.jsx';
import Dialog from '../components/Dialog.jsx';
import Button from '../components/Button.jsx';
import { useToast } from '../components/Toast.jsx';

function Switch({ id, label, hint, checked, onChange }) {
  return (
    <div className="setting">
      <div><label htmlFor={id} className="setting-label">{label}</label><p className="caption muted">{hint}</p></div>
      <button id={id} role="switch" aria-checked={checked} className={`switch${checked ? ' on' : ''}`} onClick={() => onChange(!checked)}>
        <span className="switch-text">{checked ? 'On' : 'Off'}</span><span className="knob" aria-hidden="true" />
      </button>
    </div>
  );
}

export default function Settings() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const s = state.settings;
  const set = (patch) => dispatch({ type: 'SETTING', patch });
  return (
    <div className="page">
      <h1>Settings</h1>
      <section className="card stack">
        <h2>Study</h2>
        <div className="field">
          <label htmlFor="limit">Daily study time</label>
          <select id="limit" value={s.dailyLimitMin} onChange={(e) => set({ dailyLimitMin: Number(e.target.value) })}>
            <option value={12}>12 minutes (about 4 concepts)</option>
            <option value={24}>24 minutes (about 8 concepts)</option>
            <option value={36}>36 minutes (about 12 concepts)</option>
          </select>
          <p className="caption muted">Today’s plan never shows more than this.</p>
        </div>
        <Switch id="rm" label="Reduce motion" hint="Turns off animations." checked={s.reduceMotion} onChange={(v) => set({ reduceMotion: v })} />
      </section>
      <section className="card stack">
        <h2>Account</h2>
        <p className="muted">Signed in as <strong>{state.user ? state.user.email : ''}</strong></p>
        <div><Button variant="secondary" onClick={() => { dispatch({ type: 'LOGOUT' }); nav('/login', { replace: true }); }}>Log out</Button></div>
      </section>
      <section className="card stack">
        <h2>Demo controls</h2>
        <p className="muted">These let you show how the app behaves when something goes wrong.</p>
        <Switch id="off" label="Simulate offline" hint="Ratings are saved on this device and synced later." checked={s.simulateOffline} onChange={(v) => set({ simulateOffline: v })} />
        <Switch id="err" label="Simulate a server error" hint="Pages show a “Try again” message when they load." checked={s.simulateError} onChange={(v) => set({ simulateError: v })} />
        <Switch id="den" label="Simulate blocked notifications" hint="Shows the “Reminders are turned off” message at the end of onboarding." checked={s.simulateDenied} onChange={(v) => set({ simulateDenied: v })} />
        <div className="row">
          <Button variant="secondary" onClick={() => { dispatch({ type: 'LOGOUT', expired: true }); nav('/login', { replace: true }); }}>Simulate session expired</Button>
          <Button variant="secondary" onClick={() => setConfirm(true)}>Reset demo data</Button>
        </div>
      </section>
      {confirm && (
        <Dialog title="Reset demo data?" message="This puts back the original sample concepts and clears your ratings. You cannot undo this." confirmLabel="Reset data" danger
          onCancel={() => setConfirm(false)}
          onConfirm={() => { dispatch({ type: 'RESET' }); setConfirm(false); toast.show({ message: 'Demo data was reset.' }); }} />
      )}
    </div>
  );
}

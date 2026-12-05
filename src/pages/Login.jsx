import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store.jsx';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import { Banner } from '../components/Blocks.jsx';
import { useToast } from '../components/Toast.jsx';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// S-02 Log in. There is no server: any valid email and a password of 8 or more characters signs in (demo).
export default function Login() {
  const { state, dispatch, simulatedOffline } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState(state.user ? state.user.email : '');
  const [pw, setPw] = useState('');
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [netErr, setNetErr] = useState(false);
  const touch = (k) => setTouched((t) => ({ ...t, [k]: true }));

  const errors = {};
  if (!email.trim()) errors.email = 'Type your email address.';
  else if (!EMAIL.test(email.trim())) errors.email = 'Enter a valid email address, for example name@example.com.';
  if (!pw) errors.pw = 'Type your password.';
  else if (pw.length < 8) errors.pw = 'Your password needs at least 8 characters.';
  const show = (k) => touched[k] && errors[k];

  const submit = (e) => {
    e.preventDefault();
    setTouched({ email: true, pw: true });
    if (Object.keys(errors).length) return;
    // Sign-in is local (no server), so only the demo switch can make it show the no-internet message.
    if (simulatedOffline) { setNetErr(true); return; }
    setNetErr(false); setLoading(true);
    setTimeout(() => {
      dispatch({ type: 'LOGIN', user: { email: email.trim() } });
      nav(state.onboarded ? '/' : '/onboarding', { replace: true });
    }, 700);
  };
  const Err = ({ k }) => (show(k) ? <p className="field-error" role="alert" id={`e-${k}`}><Icon name="alert" size={18} /> {errors[k]}</p> : null);

  return (
    <div className="auth">
      <div className="card auth-card">
        <span className="logo-name">Retentia</span>
        <h1>Log in</h1>
        <p className="muted">Welcome back. Your review plan is waiting.</p>
        {state.sessionExpired && <Banner icon="alert" tone="error">Your session expired. Log in again to continue. Your reviews are saved.</Banner>}
        {netErr && <Banner icon="wifiOff" tone="error">No internet. Check your connection and try again.</Banner>}
        <form className="stack" onSubmit={submit} noValidate>
          <div className="field full">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" placeholder="name@example.com" value={email} aria-invalid={!!show('email')} aria-describedby={show('email') ? 'e-email' : undefined}
              onChange={(e) => setEmail(e.target.value)} onBlur={() => touch('email')} />
            <Err k="email" />
          </div>
          <div className="field full">
            <label htmlFor="pw">Password</label>
            <input id="pw" type="password" autoComplete="current-password" placeholder="At least 8 characters" value={pw} aria-invalid={!!show('pw')} aria-describedby={show('pw') ? 'e-pw' : undefined}
              onChange={(e) => setPw(e.target.value)} onBlur={() => touch('pw')} />
            <Err k="pw" />
          </div>
          <Button type="submit" loading={loading} className="block">Log in</Button>
          <div><Button variant="text" type="button" onClick={() => toast.show({ message: 'Password reset is not available in this demo. Any password with 8 or more characters works.', duration: 6000 })}>Forgot password?</Button></div>
        </form>
      </div>
    </div>
  );
}

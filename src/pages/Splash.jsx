import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store.jsx';

// S-01 Splash: shows the name for a moment, then goes to Log in (new visit) or into the app.
export default function Splash() {
  const { state } = useStore();
  const nav = useNavigate();
  useEffect(() => {
    const t = setTimeout(() => nav(state.user ? (state.onboarded ? '/' : '/onboarding') : '/login', { replace: true }), 1800);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="splash" role="status" aria-label="Retentia is loading">
      <svg className="splash-art" width="340" height="200" viewBox="0 0 340 200" aria-hidden="true">
        <g stroke="#fff" strokeOpacity="0.35" strokeWidth="3">
          <line x1="40" y1="120" x2="130" y2="40" /><line x1="130" y1="40" x2="230" y2="80" /><line x1="230" y1="80" x2="300" y2="150" />
          <line x1="40" y1="120" x2="150" y2="170" /><line x1="150" y1="170" x2="300" y2="150" />
        </g>
        <g fill="#fff">
          <circle cx="40" cy="120" r="14" fillOpacity="0.9" /><circle cx="130" cy="40" r="10" fillOpacity="0.6" /><circle cx="230" cy="80" r="18" fillOpacity="0.9" />
          <circle cx="300" cy="150" r="9" fillOpacity="0.5" /><circle cx="150" cy="170" r="12" fillOpacity="0.7" />
        </g>
      </svg>
      <h1 className="splash-name">Retentia</h1>
      <p>Remember what you study</p>
      <div className="splash-track" aria-hidden="true"><div className="splash-fill" /></div>
      <p className="caption">Loading your review plan…</p>
    </div>
  );
}

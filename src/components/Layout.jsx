import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { useToast } from './Toast.jsx';
import { Banner } from './Blocks.jsx';

const ITEMS = [['Home', '/'], ['Today', '/today'], ['Graph', '/graph'], ['Add', '/add'], ['Forecast', '/forecast'], ['Settings', '/settings']];

export default function Layout() {
  const { state, dispatch, offline } = useStore();
  const toast = useToast();
  const { pathname } = useLocation();

  // When the connection comes back, saved ratings are synced.
  useEffect(() => {
    if (!offline && state.pending > 0) {
      const n = state.pending;
      dispatch({ type: 'SYNC' });
      toast.show({ message: `Back online. ${n} saved rating${n > 1 ? 's' : ''} synced.` });
    }
  }, [offline, state.pending]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="app">
      <a className="skip" href="#main">Skip to content</a>
      <nav className="nav" aria-label="Main">
        <div className="logo"><span className="logo-name">Retentia</span><span className="caption muted">Remember what you study</span></div>
        {ITEMS.map(([label, to]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-item${isActive || (to === '/today' && pathname === '/review') ? ' active' : ''}`}>
            {label}
          </NavLink>
        ))}
      </nav>
      <main className="main" id="main" tabIndex={-1}>
        {offline && (
          <Banner icon="wifiOff" tone="warn">
            <strong>No internet.</strong> You can still review. Your ratings are saved on this device and will sync when you are back online.
          </Banner>
        )}
        <Outlet />
      </main>
    </div>
  );
}

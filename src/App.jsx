import { Navigate, Route, Routes } from 'react-router-dom';
import { useStore } from './store.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Today from './pages/Today.jsx';
import Review from './pages/Review.jsx';
import CaughtUp from './pages/CaughtUp.jsx';
import Forecast from './pages/Forecast.jsx';
import Settings from './pages/Settings.jsx';
import Placeholder from './pages/Placeholder.jsx';
import Add from './pages/Add.jsx';
import Accept from './pages/Accept.jsx';
import AddManual from './pages/AddManual.jsx';
import Graph from './pages/Graph.jsx';
import Node from './pages/Node.jsx';
import Splash from './pages/Splash.jsx';
import Login from './pages/Login.jsx';
import Onboarding from './pages/Onboarding.jsx';

// Everything inside the app needs a signed-in user who has finished onboarding.
function Gate() {
  const { state } = useStore();
  // A returning user (or an expired session) goes straight to Log in. A brand-new visitor starts at the Splash.
  if (!state.user) return <Navigate to={state.onboarded || state.sessionExpired ? '/login' : '/splash'} replace />;
  if (!state.onboarded) return <Navigate to="/onboarding" replace />;
  return <Layout />;
}

// Onboarding needs a signed-in user, but not a finished onboarding.
function NeedUser({ children }) {
  const { state } = useStore();
  return state.user ? children : <Navigate to="/splash" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/splash" element={<Splash />} />
      <Route path="/login" element={<Login />} />
      <Route path="/onboarding" element={<NeedUser><Onboarding /></NeedUser>} />
      <Route element={<Gate />}>
        <Route path="/" element={<Home />} />
        <Route path="/today" element={<Today />} />
        <Route path="/review" element={<Review />} />
        <Route path="/caught-up" element={<CaughtUp />} />
        <Route path="/forecast" element={<Forecast />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/graph" element={<Graph />} />
        <Route path="/graph/:id" element={<Node />} />
        <Route path="/add" element={<Add />} />
        <Route path="/add/topics" element={<Accept />} />
        <Route path="/add/manual" element={<AddManual />} />
        <Route path="*" element={<Placeholder title="Page not found" />} />
      </Route>
    </Routes>
  );
}

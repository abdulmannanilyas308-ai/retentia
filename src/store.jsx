import { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { buildSeed } from './data/seed.js';
import { today, addDays } from './lib/dates.js';
import { RATINGS } from './lib/schedule.js';

const KEY = 'retentia-v1';
const defaultSettings = { dailyLimitMin: 24, minutesPerConcept: 3, simulateOffline: false, simulateError: false, simulateDenied: false, reduceMotion: false };

function fresh() {
  return { concepts: buildSeed(), settings: { ...defaultSettings }, pending: 0, reviewed: { date: today(), count: 0 }, last: null, extendedDate: null, user: null, onboarded: false, sessionExpired: false };
}
function init() {
  try {
    const raw = typeof localStorage !== 'undefined' && localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw) };
  } catch (e) { /* ignore broken storage and start fresh */ }
  return fresh();
}

function reducer(s, a) {
  switch (a.type) {
    case 'RATE': {
      const c = s.concepts.find((x) => x.id === a.id);
      if (!c) return s;
      const r = RATINGS[a.rating];
      const now = today();
      const updated = { ...c, strength: r.strength, interval: r.days, lastReviewed: now, due: addDays(now, r.days), history: [...c.history, { date: now, rating: a.rating }] };
      const prevCount = s.reviewed.date === now ? s.reviewed.count : 0;
      return {
        ...s,
        concepts: s.concepts.map((x) => (x.id === a.id ? updated : x)),
        reviewed: { date: now, count: prevCount + 1 },
        pending: s.pending + (a.offline ? 1 : 0),
        last: { id: a.id, prev: c, offline: !!a.offline, rating: a.rating, days: r.days },
      };
    }
    case 'UNDO': {
      if (!s.last) return s;
      const now = today();
      const cnt = s.reviewed.date === now ? Math.max(0, s.reviewed.count - 1) : 0;
      return {
        ...s,
        concepts: s.concepts.map((x) => (x.id === s.last.id ? s.last.prev : x)),
        reviewed: { date: now, count: cnt },
        pending: Math.max(0, s.pending - (s.last.offline ? 1 : 0)),
        last: null,
      };
    }
    case 'SYNC': return { ...s, pending: 0 };
    case 'CONTINUE_ANYWAY': return { ...s, extendedDate: today() };
    case 'SETTING': return { ...s, settings: { ...s.settings, ...a.patch } };
    case 'ADD_CONCEPTS': return { ...s, concepts: [...s.concepts, ...a.concepts] };
    case 'REMOVE_CONCEPTS': return { ...s, concepts: s.concepts.filter((x) => !a.ids.includes(x.id)) };
    case 'LOGIN': return { ...s, user: a.user, sessionExpired: false };
    case 'LOGOUT': return { ...s, user: null, sessionExpired: !!a.expired };
    case 'ONBOARDED': return { ...s, onboarded: true, settings: { ...s.settings, ...(a.patch || {}) } };
    case 'RESET': return { ...fresh(), user: s.user, onboarded: s.onboarded };
    default: return s;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, init);
  const [draft, setDraft] = useState(null); // topics found in an uploaded file, waiting to be accepted
  // Start as online. Browsers sometimes report a wrong online flag at load, so only the online and offline events change this.
  const [navOffline, setNavOffline] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
  }, [state]);

  useEffect(() => {
    const off = () => setNavOffline(true);
    const on = () => setNavOffline(false);
    window.addEventListener('offline', off);
    window.addEventListener('online', on);
    return () => { window.removeEventListener('offline', off); window.removeEventListener('online', on); };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', !!state.settings.reduceMotion);
  }, [state.settings.reduceMotion]);

  const offline = state.settings.simulateOffline || navOffline;
  return <Ctx.Provider value={{ state, dispatch, offline, simulatedOffline: state.settings.simulateOffline, draft, setDraft }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}

// Pretends to load data from a server so loading and error states can be shown and tested.
export function useFakeFetch() {
  const { state } = useStore();
  const [status, setStatus] = useState('loading');
  const [tick, setTick] = useState(0);
  useEffect(() => {
    setStatus('loading');
    const t = setTimeout(() => setStatus(state.settings.simulateError ? 'error' : 'ready'), 450);
    return () => clearTimeout(t);
  }, [tick, state.settings.simulateError]);
  return { status, retry: () => setTick((n) => n + 1) };
}

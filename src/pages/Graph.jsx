import { useNavigate } from 'react-router-dom';
import { useStore, useFakeFetch } from '../store.jsx';
import { courseList } from '../lib/concepts.js';
import { currentStrength, statusOf } from '../lib/schedule.js';
import { BackLink, EmptyState, ErrorState, Pill, Skeleton } from '../components/Blocks.jsx';

const W = 1000;
const PER_ROW = 6;
const GAP = 130;
const ROW_H = 96;
const short = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

// Splits a course name into short lines so it fits inside its circle.
function wrap(name) {
  const lines = [];
  let cur = '';
  for (const w of name.split(' ')) {
    if (cur && (cur + ' ' + w).length > 10) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3).map((l, i, a) => (i === 2 && a.length === 3 ? short(l, 9) : l));
}

// Each course is a band: the course circle on the left, its concepts in rows to the right.
function layout(concepts) {
  const bands = [];
  const nodes = [];
  let y = 0;
  for (const course of courseList(concepts)) {
    const list = concepts.filter((c) => c.course === course);
    const rows = Math.ceil(list.length / PER_ROW);
    const h = rows * ROW_H + 24;
    const rowYs = Array.from({ length: rows }, (_, r) => y + 12 + 36 + r * ROW_H);
    const hub = { course, x: 70, y: y + h / 2 };
    const trunk = { x: 150, y1: rowYs[0], y2: rowYs[rows - 1] };
    list.forEach((c, i) => nodes.push({ c, x: 210 + (i % PER_ROW) * GAP, y: rowYs[Math.floor(i / PER_ROW)] }));
    const rowLines = rowYs.map((ry, r) => ({ y: ry, x2: 210 + (Math.min(PER_ROW, list.length - r * PER_ROW) - 1) * GAP }));
    bands.push({ course, y, h, hub, trunk, rowLines });
    y += h + 12;
  }
  return { bands, nodes, H: Math.max(120, y) };
}

// S-08 Knowledge map. Brighter nodes mean a stronger memory, and every node also shows its percentage.
export default function Graph() {
  const { state } = useStore();
  const { status, retry } = useFakeFetch();
  const nav = useNavigate();
  const { bands, nodes, H } = layout(state.concepts);
  const open = (id) => nav(`/graph/${id}`);

  return (
    <div className="page">
      <BackLink to="/" />
      <h1>Knowledge map</h1>
      {status === 'loading' && <Skeleton rows={6} label="Drawing your knowledge map…" />}
      {status === 'error' && <ErrorState title="We couldn’t load your map" message="Check your connection and try again. Your topics are safe on this device." onRetry={retry} backTo="/" />}
      {status === 'ready' && state.concepts.length === 0 && <EmptyState icon="share" title="Your map is empty" message="Add topics and they will appear here as a map of what you know." actionLabel="Add topics" to="/add" />}
      {status === 'ready' && state.concepts.length > 0 && (
        <>
          <p className="muted">Select a concept to see its details.</p>
          <div className="card map-card">
            <svg viewBox={`0 0 ${W} ${H}`} className="map" role="group" aria-label="Knowledge map. The list below has the same concepts.">
              {bands.map((b) => (
                <g key={b.course}>
                  <rect x="0" y={b.y} width={W} height={b.h} rx="16" fill="var(--bg)" />
                  <line x1={b.hub.x} y1={b.hub.y} x2={b.trunk.x} y2={b.hub.y} stroke="var(--border-strong)" strokeWidth="2" />
                  <line x1={b.trunk.x} y1={b.trunk.y1} x2={b.trunk.x} y2={b.trunk.y2} stroke="var(--border-strong)" strokeWidth="2" />
                  {b.rowLines.map((r) => <line key={r.y} x1={b.trunk.x} y1={r.y} x2={r.x2} y2={r.y} stroke="var(--border-strong)" strokeWidth="2" />)}
                  <circle cx={b.hub.x} cy={b.hub.y} r="44" fill="var(--primary-dark)" />
                  <text x={b.hub.x} y={b.hub.y - ((wrap(b.course).length - 1) * 8) + 5} textAnchor="middle" className="hub-text">
                    {wrap(b.course).map((l, i) => <tspan key={i} x={b.hub.x} dy={i === 0 ? 0 : 16}>{l}</tspan>)}
                  </text>
                </g>
              ))}
              {nodes.map(({ c, x, y }) => {
                const s = currentStrength(c);
                return (
                  <g key={c.id} className="node" role="link" tabIndex={0} aria-label={`${c.title}, ${s} percent remembered`}
                    onClick={() => open(c.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(c.id); } }}>
                    <circle cx={x} cy={y} r="26" fill="var(--surface)" />
                    <circle cx={x} cy={y} r="26" fill="var(--primary)" fillOpacity={0.15 + (s / 100) * 0.85} stroke="var(--primary-dark)" strokeWidth="2" />
                    <text x={x} y={y + 5} textAnchor="middle" className="node-pct" fill={s >= 55 ? '#fff' : 'var(--text)'}>{s}%</text>
                    <text x={x} y={y + 46} textAnchor="middle" className="node-label">{short(c.title, 16)}</text>
                  </g>
                );
              })}
            </svg>
            <div className="legend" aria-label="Legend">
              <span><i className="dot strong" /> Strong: remembered well</span>
              <span><i className="dot weak" /> Fading: needs a review soon</span>
              <span className="caption muted">Each node shows its percentage, so colour is never the only clue.</span>
            </div>
          </div>
          <h2>All concepts</h2>
          <ul className="concept-list">
            {state.concepts.map((c) => (
              <li key={c.id}>
                <button className="card row-item concept-btn" onClick={() => open(c.id)}>
                  <span><span className="row-title">{c.title}</span> <span className="caption muted">{c.course}</span></span>
                  <span className="row"><strong>{currentStrength(c)}%</strong><Pill status={statusOf(c)} /></span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

import { useStore } from '../store.jsx';
import { dueList } from '../lib/schedule.js';
import { addDays, niceDate, today } from '../lib/dates.js';
import Button from '../components/Button.jsx';
import { BackLink } from '../components/Blocks.jsx';
import Icon from '../components/Icon.jsx';

export default function CaughtUp() {
  const { state } = useStore();
  const t = today();
  const waiting = dueList(state.concepts, t).length;
  const future = state.concepts.filter((c) => c.due > t).sort((a, b) => a.due.localeCompare(b.due));
  const next = waiting > 0 ? addDays(t, 1) : future[0] && future[0].due;
  const reviewed = state.reviewed.date === t ? state.reviewed.count : 0;
  return (
    <div className="page">
      <BackLink to="/today" />
      <div className="card empty big">
        <div className="empty-tile success"><Icon name="checkCircle" size={44} color="var(--success)" /></div>
        <h1>All caught up</h1>
        <p className="muted">
          {reviewed > 0 ? `You reviewed ${reviewed} concept${reviewed > 1 ? 's' : ''} today. ` : ''}
          {waiting > 0 ? `${waiting} more ${waiting > 1 ? 'are' : 'is'} waiting for tomorrow’s plan.` : 'Nothing more is due today.'}
        </p>
        <p><strong>Next review:</strong> {next ? niceDate(next) : 'nothing scheduled yet'}</p>
        <div className="row">
          <Button to="/forecast">View forecast</Button>
          <Button variant="secondary" to="/">Home</Button>
        </div>
      </div>
    </div>
  );
}

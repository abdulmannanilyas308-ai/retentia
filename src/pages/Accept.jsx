import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { courseList, guessCourse, makeConcept, norm } from '../lib/concepts.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import { useToast } from '../components/Toast.jsx';
import { BackLink } from '../components/Blocks.jsx';

// S-12 Accept topics: the student keeps or drops each suggested topic before anything is added.
export default function Accept() {
  const { state, dispatch, draft, setDraft } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const topics = draft ? draft.topics : [];
  const courses = courseList(state.concepts);
  const guess = useMemo(() => (draft ? guessCourse(state.concepts, draft.fileName, draft.cover) : ''), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [course, setCourse] = useState(guess);
  const [newCourse, setNewCourse] = useState('');
  const [ticked, setTicked] = useState(() => new Set(topics.map((_, i) => i)));
  const [added, setAdded] = useState(null);

  if (!draft && !added) return <Navigate to="/add" replace />;

  const finalCourse = course === '__new' ? newCourse.replace(/\s+/g, ' ').trim() : course;
  const isDup = (t) => !!finalCourse && state.concepts.some((c) => c.course === finalCourse && norm(c.title) === norm(t.title));
  const selectable = topics.map((t, i) => i).filter((i) => !isDup(topics[i]));
  const chosen = selectable.filter((i) => ticked.has(i));
  const allOn = selectable.length > 0 && chosen.length === selectable.length;
  const toggle = (i) => setTicked((s) => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n; });
  const toggleAll = () => setTicked(new Set(allOn ? [] : topics.map((_, i) => i)));
  const canAdd = chosen.length > 0 && !!finalCourse;

  const add = () => {
    if (!canAdd) return;
    const items = chosen.map((i) => makeConcept({ course: finalCourse, title: topics[i].title, prompt: topics[i].prompt, answer: topics[i].answer }));
    const ids = items.map((c) => c.id);
    dispatch({ type: 'ADD_CONCEPTS', concepts: items });
    setAdded({ count: items.length, course: finalCourse });
    toast.show({
      message: `${items.length} topic${items.length > 1 ? 's' : ''} added to your knowledge graph.`, actionLabel: 'Undo', duration: 7000,
      onAction: () => { dispatch({ type: 'REMOVE_CONCEPTS', ids }); setAdded(null); },
    });
  };
  const leave = (to) => { nav(to); setDraft(null); };

  if (added) {
    return (
      <div className="page">
        <h1>Topics added</h1>
        <div className="empty card big">
          <div className="empty-tile success"><Icon name="checkCircle" size={36} color="var(--success)" /></div>
          <h3>{added.count} topic{added.count > 1 ? 's' : ''} added</h3>
          <p className="muted">They are in {added.course} and due today, so they will show up in Today’s plan.</p>
          <div className="row"><Button onClick={() => leave('/graph')}>View in Graph</Button><Button variant="secondary" onClick={() => leave('/add')}>Add more</Button></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <BackLink to="/add" />
      <h1>Accept topics</h1>
      <p className="muted">{topics.length} topic{topics.length > 1 ? 's' : ''} found in {draft.fileName}. Untick topics you do not want.</p>

      <div className="field">
        <label htmlFor="course">Course for these topics</label>
        <select id="course" value={course} onChange={(e) => setCourse(e.target.value)}>
          <option value="">Choose a course</option>
          {courses.map((c) => <option key={c} value={c}>{c}</option>)}
          <option value="__new">A new course…</option>
        </select>
        {course === '__new' && <input type="text" aria-label="New course name" placeholder="For example, Computer Networks" value={newCourse} maxLength={60} onChange={(e) => setNewCourse(e.target.value)} />}
        {!finalCourse && <p className="field-error"><Icon name="alert" size={18} /> Choose a course for these topics.</p>}
      </div>

      <div className="row-between">
        <h2>{chosen.length} of {selectable.length} selected</h2>
        <Button variant="text" onClick={toggleAll}>{allOn ? 'Untick all' : 'Select all'}</Button>
      </div>

      <ul className="topic-list">
        {topics.map((t, i) => {
          const dup = isDup(t);
          return (
            <li key={i}>
              <label className={`topic${dup ? ' dup' : ''}`}>
                <input type="checkbox" checked={!dup && ticked.has(i)} disabled={dup} onChange={() => toggle(i)} />
                <span className="topic-text"><strong>{t.title}</strong><span className="caption muted">{t.source}</span></span>
                {dup && <span className="pill pill-strong"><Icon name="check" size={16} />Already in your graph</span>}
              </label>
            </li>
          );
        })}
      </ul>

      <div className="row">
        <Button onClick={add} disabled={!canAdd}>Add to knowledge graph</Button>
        <Button variant="secondary" onClick={() => leave('/add')}>Cancel</Button>
      </div>
      {chosen.length === 0 && <p className="caption muted" role="status">Tick at least one topic to continue.</p>}
    </div>
  );
}

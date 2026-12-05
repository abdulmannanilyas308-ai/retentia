import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { courseList, makeConcept, norm } from '../lib/concepts.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import { useToast } from '../components/Toast.jsx';
import { BackLink } from '../components/Blocks.jsx';

const clean = (s) => s.replace(/\s+/g, ' ').trim();

// S-13 Add manually: the fallback when slides cannot be read.
export default function AddManual() {
  const { state, dispatch } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const courses = courseList(state.concepts);
  const [course, setCourse] = useState('');
  const [newCourse, setNewCourse] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [touched, setTouched] = useState({});
  const touch = (k) => setTouched((t) => ({ ...t, [k]: true }));

  const courseName = course === '__new' ? clean(newCourse) : course;
  const errors = {};
  if (!courseName) errors.course = course === '__new' ? 'Type the name of the new course.' : 'Choose a course.';
  if (!clean(title)) errors.title = 'Type a topic name, for example Deadlock.';
  else if (clean(title).length > 80) errors.title = 'Use 80 characters or fewer for the topic name.';
  else if (courseName && state.concepts.some((c) => c.course === courseName && norm(c.title) === norm(title))) errors.title = `“${clean(title)}” is already in ${courseName}. Use a different name.`;
  const show = (k) => touched[k] && errors[k];

  const submit = (e) => {
    e.preventDefault();
    setTouched({ course: true, title: true });
    if (Object.keys(errors).length) return;
    const c = makeConcept({ course: courseName, title: clean(title), prompt: `Explain: ${clean(title)}`, answer: clean(notes) || 'Add your own notes for this topic.' });
    dispatch({ type: 'ADD_CONCEPTS', concepts: [c] });
    toast.show({ message: `Saved “${c.title}” in ${c.course}.`, actionLabel: 'Undo', duration: 7000, onAction: () => dispatch({ type: 'REMOVE_CONCEPTS', ids: [c.id] }) });
    nav('/add');
  };

  const Err = ({ k }) => (show(k) ? <p className="field-error" role="alert"><Icon name="alert" size={18} /> {errors[k]}</p> : null);

  return (
    <div className="page">
      <BackLink to="/add" />
      <h1>Add manually</h1>
      <form className="card stack" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="m-course">Course</label>
          <select id="m-course" value={course} aria-invalid={!!show('course')} onChange={(e) => setCourse(e.target.value)} onBlur={() => touch('course')}>
            <option value="">Choose a course</option>
            {courses.map((c) => <option key={c} value={c}>{c}</option>)}
            <option value="__new">A new course…</option>
          </select>
          {course === '__new' && <input type="text" aria-label="New course name" placeholder="For example, Computer Networks" value={newCourse} maxLength={60} aria-invalid={!!show('course')} onChange={(e) => setNewCourse(e.target.value)} onBlur={() => touch('course')} />}
          <Err k="course" />
        </div>
        <div className="field">
          <label htmlFor="m-title">Topic name</label>
          <input id="m-title" type="text" placeholder="Type a topic" value={title} aria-invalid={!!show('title')} onChange={(e) => setTitle(e.target.value)} onBlur={() => touch('title')} />
          <Err k="title" />
        </div>
        <div className="field">
          <label htmlFor="m-notes">Notes (optional)</label>
          <input id="m-notes" type="text" placeholder="Add a short note" value={notes} maxLength={300} onChange={(e) => setNotes(e.target.value)} />
          <p className="caption muted">This becomes the answer you check yourself against.</p>
        </div>
        <div><Button type="submit">Save topic</Button></div>
      </form>
    </div>
  );
}

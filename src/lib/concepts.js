import { today } from './dates.js';

export const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase().replace(/[’']/g, "'");

let counter = 0;
// A new concept created from slides or typed by hand. It is due today, so it shows up in Today's plan.
export function makeConcept({ course, title, prompt, answer }) {
  const t = today();
  return {
    id: `u-${Date.now().toString(36)}-${counter++}`,
    course, title,
    prompt: prompt || `Explain: ${title}`,
    answer: answer || 'Add your own notes for this topic.',
    due: t, lastReviewed: t, strength: 30, interval: 1, history: [],
  };
}

export const courseList = (concepts) => [...new Set(concepts.map((c) => c.course))];

// Picks the course that is named in the file name or on the cover slide, if any.
export function guessCourse(concepts, ...texts) {
  const hay = norm(texts.join(' '));
  return courseList(concepts).find((c) => hay.includes(norm(c))) || '';
}

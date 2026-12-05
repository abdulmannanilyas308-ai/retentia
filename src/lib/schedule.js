import { today, diffDays } from './dates.js';

export const RATINGS = {
  Again: { days: 1, strength: 30 },
  Hard: { days: 2, strength: 55 },
  Good: { days: 4, strength: 80 },
  Easy: { days: 7, strength: 95 },
};

// Memory strength fades with time since the last review.
export function currentStrength(c, now = today()) {
  const d = Math.max(0, diffDays(now, c.lastReviewed));
  return Math.max(5, Math.round(c.strength * Math.pow(0.5, d / (Math.max(1, c.interval) * 1.5))));
}
export function statusOf(c) {
  const s = currentStrength(c);
  if (s < 35) return 'At risk';
  if (s < 65) return 'Fading';
  return 'Strong';
}
export function dueList(concepts, now = today()) {
  return concepts.filter((c) => c.due <= now).sort((a, b) => a.due.localeCompare(b.due));
}
export function limitCount(settings) {
  return Math.floor(settings.dailyLimitMin / settings.minutesPerConcept);
}
// The plan for today: most overdue first, never more than the daily limit allows.
export function planFor(state) {
  const now = today();
  const due = dueList(state.concepts, now);
  const doneToday = state.reviewed.date === now ? state.reviewed.count : 0;
  const extended = state.extendedDate === now;
  const allowance = extended ? due.length : Math.max(0, limitCount(state.settings) - doneToday);
  const plan = due.slice(0, allowance);
  return {
    plan,
    totalDue: due.length,
    limitReached: due.length > 0 && allowance === 0,
    waiting: Math.max(0, due.length - plan.length),
    minutes: plan.length * state.settings.minutesPerConcept,
    doneToday,
  };
}
export function groupByCourse(list) {
  const map = new Map();
  for (const c of list) { if (!map.has(c.course)) map.set(c.course, []); map.get(c.course).push(c); }
  return [...map.entries()];
}
export function overdueText(c) {
  const d = diffDays(today(), c.due);
  if (d <= 0) return 'Due today';
  return d === 1 ? '1 day overdue' : `${d} days overdue`;
}

// Weakest memory first, so the concept that is fading fastest comes at the top.
export function byRisk(list) {
  return [...list].sort((a, b) => currentStrength(a) - currentStrength(b) || a.due.localeCompare(b.due));
}
// Wording used on the Today's plan rows (same as the Figma design).
export function dueLabel(c) {
  return diffDays(today(), c.due) > 0 ? 'Fading' : 'Due today';
}

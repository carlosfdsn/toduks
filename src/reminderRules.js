import { recurringOccurrence, completedOn, creationDay } from './schedule.js';
// The configured dates/times are wall-clock times on the current device.
export const REMINDER_DAYS = 35;
export const MAX_NATIVE_REMINDERS = 450;
const MINUTE = 60_000;
const time = v => typeof v === 'string' && /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(v) ? v : '';
const day = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const atTime = (date, clock) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !time(clock)) return null;
  const at = new Date(date + 'T' + clock + ':00');
  return Number.isFinite(+at) && day(at) === date ? at : null;
};
export const reminderMode = t => ['none','custom','before'].includes(t.reminderMode) ? t.reminderMode : t.remind ? 'custom' : 'none';
export const reminderUnit = t => t.reminderUnit === 'hours' ? 'hours' : 'minutes';
export const reminderOffset = t => {
  const v = t.reminderOffset;
  return Number.isInteger(v) && v >= 0 && v <= (reminderUnit(t) === 'hours' ? 168 : 10080) ? v : 30;
};
export const reminderMinutes = t => reminderOffset(t) * (reminderUnit(t) === 'hours' ? 60 : 1);
export const reminderConfigured = t => reminderMode(t) === 'custom' ? !!t.remind :
  reminderMode(t) === 'before' && !!time(t.deadlineTime) && (!!t.deadline || !!t.repeat?.length);

const occurrence = (task, occurrenceDay, trigger, due) => ({
  task, occurrenceDay, at: +trigger, due: due ? +due : null,
  key: JSON.stringify([task.id, occurrenceDay, +trigger]),
});

// A single date is not limited by the recurring scheduling window.
export function reminderOccurrences(tasks, from, until, { includeDistant = false } = {}) {
  const result = [];
  for (const task of tasks) {
    if (!reminderConfigured(task)) continue;
    const mode = reminderMode(task), repeating = !!task.repeat?.length;
    if (!repeating) {
      if (task.done) continue;
      const due = atTime(task.deadline, task.deadlineTime);
      const trigger = mode === 'before' && due ? new Date(+due - reminderMinutes(task) * MINUTE)
        : mode === 'custom' ? atTime(task.remind, time(task.remindTime) || '08:00') : null;
      if (trigger && +trigger >= from && (includeDistant || +trigger <= until)) {
        result.push(occurrence(task, task.deadline || task.remind, trigger, due));
      }
      continue;
    }
    // Lead time can cross midnight (or several days); look ahead for the due occurrence.
    const lead = mode === 'before' ? reminderMinutes(task) * MINUTE : 0;
    const cursor = new Date(from); cursor.setHours(12,0,0,0);
    const end = new Date(until + lead); end.setHours(23,59,59,999);
    while (+cursor <= +end) {
      const date = day(cursor);
      if (recurringOccurrence(task,date) && !completedOn(task,date) && (mode !== 'custom' || date >= task.remind)) {
        const due = atTime(date, task.deadlineTime);
        const trigger = mode === 'before' && due ? new Date(+due - lead)
          : mode === 'custom' ? atTime(date, time(task.remindTime) || '08:00') : null;
        if (trigger && day(trigger)>=creationDay(task) && +trigger >= from && +trigger <= until) result.push(occurrence(task, date, trigger, due));
      }
      cursor.setDate(cursor.getDate()+1);
    }
  }
  return result.sort((a,b) => a.at-b.at || a.key.localeCompare(b.key));
}

export function nativeReminderIds(events, userId) {
  const used = new Set();
  return events.map(event => {
    let hash = 2166136261;
    for (const c of userId + ':' + event.key) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
    let id = (hash >>> 0) % 2147483646 + 1;
    while (used.has(id)) id = id % 2147483646 + 1;
    used.add(id);
    return { ...event, id };
  });
}

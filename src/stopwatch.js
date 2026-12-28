// A wall-clock anchor survives reloads and background throttling, without a ticking database.
export const EMPTY_STOPWATCH = { elapsed: 0, startedAt: null };
export function normalizeStopwatch(value, now = Date.now()) {
  const elapsed = Number.isFinite(value?.elapsed) && value.elapsed >= 0 ? value.elapsed : 0;
  const startedAt = Number.isFinite(value?.startedAt) && value.startedAt >= 0 && value.startedAt <= now ? value.startedAt : null;
  return {elapsed, startedAt};
}
export function elapsedTime(state, now = Date.now()) {
  return state.elapsed + (state.startedAt === null ? 0 : Math.max(0, now - state.startedAt));
}
export function changeStopwatch(state, action, now = Date.now()) {
  if (action === 'reset') return {...EMPTY_STOPWATCH};
  if (action === 'start' && state.startedAt === null) return {...state, startedAt: now};
  if (action === 'pause' && state.startedAt !== null) return {elapsed: elapsedTime(state, now), startedAt: null};
  return state;
}
export function stopwatchText(milliseconds) {
  const seconds = Math.floor(Math.max(0, milliseconds) / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
}

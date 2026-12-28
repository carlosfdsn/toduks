import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, changeSubtask, groupTasks, isSubDone, normalize, reorderTask, isDone } from '../src/data.js';

const today = '2026-12-28';
const task = (id, priority = 1, extra = {}) => ({
  id, title: id, cats: ['pessoal'], repeat: [], done: false, priority, deadline: '', subs: [], ...extra,
});
const data = (...tasks) => ({ ...EMPTY, tasks });
const ids = (d, group = 'Sem data') => groupTasks(
  d.tasks.map(t => ({ ...t, done: isDone(t, today) })), today, d.taskOrder,
).find(([name]) => name === group)?.[1].map(t => t.id);

test('subtask CRUD preserves parent and rewards, validates title and retains completion on rename', () => {
  const initial = data(task('a'), task('b'));
  let d = changeSubtask(initial, 'a', { type: 'add', id: 's', title: '  Sub  ' }, today);
  assert.deepEqual(d.tasks[0].subs, [{ id: 's', title: 'Sub', doneOn: null }]);
  assert.equal(changeSubtask(d, 'a', { type: 'add', id: 's2', title: '  ' }, today), d);
  assert.equal(changeSubtask(d, 'a', { type: 'add', id: 's', title: 'duplicate' }, today), d);
  d = changeSubtask(d, 'a', { type: 'toggle', id: 's' }, today);
  d = changeSubtask(d, 'a', { type: 'rename', id: 's', title: 'Renamed' }, today);
  assert.deepEqual(d.tasks[0].subs, [{ id: 's', title: 'Renamed', doneOn: today }]);
  assert.equal(changeSubtask(d, 'a', { type: 'rename', id: 's', title: ' ' }, today), d);
  d = normalize(JSON.parse(JSON.stringify(d)));
  assert.equal(d.tasks[0].subs[0].title, 'Renamed');
  d = changeSubtask(d, 'a', { type: 'toggle', id: 's' }, today);
  assert.equal(d.tasks[0].subs[0].doneOn, null);
  d = changeSubtask(d, 'a', { type: 'remove', id: 's' }, today);
  assert.deepEqual(d.tasks[0].subs, []);
  assert.equal(d.tasks[0].done, false);
  assert.equal(d.balance, initial.balance);
  assert.deepEqual(d.history, initial.history);
  assert.deepEqual(initial.tasks[0].subs, []);
  assert.equal(changeSubtask(d, 'missing', { type: 'remove', id: 's' }, today), d);
});

test('recurring subtasks still reset daily', () => {
  const d = data(task('a', 1, { repeat: [1], subs: [{ id: 's', title: 'Sub', doneOn: '2026-12-21' }] }));
  assert.equal(isSubDone(d.tasks[0], d.tasks[0].subs[0], today), false);
  const next = changeSubtask(d, 'a', { type: 'toggle', id: 's' }, today);
  assert.equal(isSubDone(next.tasks[0], next.tasks[0].subs[0], today), true);
});

test('manual order overrides priority only in the chosen group and survives backup/cloud JSON', () => {
  const original = data(task('a', 0), task('b', 2), task('c', 1), task('d', 2, { deadline: today }));
  assert.deepEqual(ids(original), ['b', 'c', 'a']);
  const d = reorderTask(original, 'Sem data', 'a', 'b', 'before', today);
  assert.deepEqual(ids(d), ['a', 'b', 'c']);
  assert.deepEqual(ids(d, 'Hoje'), ['d']);
  assert.equal(d.tasks, original.tasks);
  assert.deepEqual(ids(normalize(JSON.parse(JSON.stringify(d)))), ['a', 'b', 'c']);
  const after = reorderTask(d, 'Sem data', 'a', 'c', 'after', today);
  assert.deepEqual(ids(after), ['b', 'c', 'a']);
  assert.equal(reorderTask(after, 'Sem data', 'a', 'd', 'before', today), after);
  assert.equal(reorderTask(after, 'Sem data', 'a', 'c', 'after', today), after);
  assert.deepEqual(ids({ ...d, tasks: [task('new', 2), ...d.tasks] }), ['a', 'b', 'c', 'new']);
});

test('old backups and malformed/obsolete order data are normalized safely', () => {
  const initial = data(task('a'), task('b'));
  delete initial.taskOrder;
  assert.deepEqual(normalize(initial).taskOrder, {});
  const next = normalize({ ...initial, taskOrder: { 'Sem data': ['b', 'b', 'deleted', 3], 'Hoje': 'invalid', unknown: ['a'] } });
  assert.deepEqual(next.taskOrder, { 'Sem data': ['b'] });
  assert.deepEqual(ids(next), ['b', 'a']);
});

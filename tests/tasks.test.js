import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, changeSubtask, groupTasks, isSubDone, normalize, reorderTask, isDone, taskWorth, creditedWorth, allCats, toggleTask, setTaskCats, setTaskPriority, shift } from '../src/data.js';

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

test('automatic order sorts dates and times, using priority only for ties and leaving undated/untimed entries last', () => {
  const d = data(
    task('no-hour', 2, { deadline: today }),
    task('late-hour', 2, { deadline: today, deadlineTime: '15:30' }),
    task('early-hour', 0, { deadline: today, deadlineTime: '09:05' }),
    task('midnight', 1, { deadline: today, deadlineTime: '00:00' }),
    task('tie', 2, { deadline: today, deadlineTime: '09:05' }),
    task('no-date', 2),
  );
  assert.deepEqual(ids(d, 'Hoje'), ['midnight', 'tie', 'early-hour', 'late-hour', 'no-hour']);
  const groups = groupTasks(d.tasks, today, {}, '10:00');
  assert.deepEqual(groups[0][1].map(t => t.id), ['midnight', 'tie', 'early-hour']);
  assert.deepEqual(groups[1][1].map(t => t.id), ['late-hour', 'no-hour']);
  const manual = reorderTask(d, 'Hoje', 'no-hour', 'midnight', 'before', today);
  assert.equal(manual.taskSort, 'manual');
  const auto = { ...manual, taskSort: 'auto' };
  assert.deepEqual(groupTasks(auto.tasks, today, {})[0][1].map(t => t.id), ['midnight', 'tie', 'early-hour', 'late-hour', 'no-hour']);
  const switched = reorderTask(auto, 'Hoje', 'late-hour', 'midnight', 'before', today);
  assert.equal(switched.taskSort, 'manual');
  assert.deepEqual(ids(switched, 'Hoje'), ['late-hour', 'midnight', 'tie', 'early-hour', 'no-hour']);
});

test('normalization preserves legitimate time and timezone fields, removes invalid hours and migrates legacy sorting', () => {
  const d = normalize(data(
    task('a', 1, { deadline: today, deadlineTime: '07:45', remind: today, remindTime: '09:05', remindTimezone: 'America/Recife' }),
    task('b', 1, { deadline: today, deadlineTime: '24:00', remind: today, remindTime: '9:05', remindTimezone: 'Not/AZone' }),
    task('c', 1, { deadlineTime: '08:00', remindTime: '09:00' }),
    task('d', 1, { repeat: [1], deadlineTime: '10:15' }),
  ));
  assert.equal(d.tasks[0].deadlineTime, '07:45');
  assert.equal(d.tasks[0].remindTime, '09:05');
  assert.equal(d.tasks[0].remindTimezone, 'America/Recife');
  assert.equal(d.tasks[1].deadlineTime, '');
  assert.equal(d.tasks[1].remindTime, '');
  assert.equal(d.tasks[1].remindTimezone, '');
  assert.equal(d.tasks[2].deadlineTime, '');
  assert.equal(d.tasks[2].remindTime, '');
  assert.equal(d.tasks[3].deadlineTime, '10:15');
  const legacy = data(task('a'), task('b'));
  delete legacy.taskSort;
  legacy.taskOrder = {'Sem data':['b','a']};
  assert.equal(normalize(legacy).taskSort, 'manual');
});

test('priority modifies category reward; maximum category and streak rules are preserved', () => {
  const cats = allCats({});
  assert.deepEqual([0, 1, 2].map(p => taskWorth(['trabalho'], cats, p)), [540, 600, 720]);
  assert.deepEqual([0, 1, 2].map(p => taskWorth(['estudos', 'pessoal'], cats, p)), [360, 400, 480]);
  assert.deepEqual([0, 1, 2].map(p => taskWorth(['trabalho'], cats, p, true)), [594, 660, 792]);
  assert.equal(taskWorth(['pessoal'], cats, 0, true), 149);
  assert.equal(taskWorth(['trabalho'], cats, undefined), 600);
  assert.equal(taskWorth(['custom'], { custom: { duks: 5 } }, 0, true), 5); // round once
});

test('completion, undo, category and priority edits keep reward and ledger consistent', () => {
  const original = data(task('priority', 0));
  let d = toggleTask(original, 'priority', today);
  assert.equal(d.balance, 135);
  assert.equal(d.tasks[0].earned, 135);
  d = setTaskPriority(d, 'priority', 2, today);
  assert.equal(d.balance, 180);
  assert.equal(d.tasks[0].earned, 180);
  assert.equal(d.history[0].amount, 45);
  assert.equal(setTaskPriority(d, 'priority', 2, today), d);
  assert.equal(setTaskPriority(d, 'priority', 3, today), d);
  d = setTaskCats(d, 'priority', ['estudos'], today);
  assert.equal(d.balance, 480);
  assert.equal(d.tasks[0].earned, 480);
  assert.equal(d.history[0].amount, 300);
  d = normalize(JSON.parse(JSON.stringify(d)));
  d = toggleTask(d, 'priority', today);
  assert.equal(d.balance, 0);
  assert.equal(d.history.reduce((sum, h) => sum + h.amount, 0), 0);
});

test('old completed tasks keep their credited amount and undo subtracts the original amount', () => {
  const old = { ...data(task('old', 2, { done: true, doneOn: today, earned: 150 })), balance: 150 };
  const d = normalize(old);
  assert.equal(d.balance, 150);
  assert.equal(creditedWorth(d.tasks[0], allCats(d.cats)), 150);
  assert.equal(toggleTask(d, 'old', today).balance, 0);
  const legacy = normalize({ ...data(task('legacy', 0, {done: true, doneOn: today})), balance: 150 });
  assert.equal(toggleTask(legacy, 'legacy', today).balance, 0);
});

test('bonus applies on the seventh day; recurring tasks change future reward without altering yesterday', () => {
  const d = data(task('repeat', 2, { cats: ['trabalho'], repeat: [0,1,2,3,4,5,6] }));
  const log = Object.fromEntries(Array.from({ length: 6 }, (_, i) => [shift(today, -i - 1), 1]));
  let done = toggleTask({ ...d, log }, 'repeat', today);
  assert.equal(done.balance, 792);
  done = setTaskPriority(done, 'repeat', 0, shift(today, 1));
  assert.equal(done.balance, 792);
  assert.equal(done.tasks[0].earned, 792);
  done = toggleTask(done, 'repeat', shift(today, 1));
  assert.equal(done.balance, 792 + 594);
  assert.equal(done.tasks[0].earned, 594);
  assert.equal(toggleTask(done, 'repeat', shift(today, 1)).balance, 792);
});

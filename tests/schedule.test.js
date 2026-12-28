import test from 'node:test';
import assert from 'node:assert/strict';
import { creationDay, completionDates, recurrenceStart, recurringOccurrence, validNewDate } from '../src/schedule.js';
import { calendarTasks, calendarDays, parseQuickTask } from '../src/productivity.js';
import { EMPTY, normalize, toggleTask, isDue, isDone, groupTasks } from '../src/data.js';
import { reminderOccurrences } from '../src/reminderRules.js';

const today='2026-12-28';
const daily={id:'daily',title:'Diária',cats:['pessoal'],repeat:[0,1,2,3,4,5,6],createdOn:today,repeatStart:today,priority:1,done:false,subs:[],deadline:'',deadlineTime:'09:00'};
test('daily task appears on and after creation, never before',()=>{
 assert.equal(calendarTasks([daily],'2026-12-27').length,0);
 assert.equal(calendarTasks([daily],today).length,1);
 assert.equal(calendarTasks([daily],'2027-01-01').length,1);
 assert.equal(isDue(daily,'2026-12-27'),false);
 const data={...EMPTY,tasks:[daily]};
 assert.equal(toggleTask(data,'daily','2026-12-27'),data);
});
test('future recurrence start is respected by the list and calendar',()=>{
 const t={...daily,repeatStart:'2027-01-20',repeat:[3]};
 assert.equal(recurrenceStart(t),'2027-01-20');
 assert.equal(calendarTasks([t],'2027-01-13').length,0);
 assert.equal(calendarTasks([t],'2027-01-20').length,1);
 assert.equal(groupTasks([t],today)[0][0],'Próximo mês');
});
test('legacy date is recovered from timestamp IDs and persisted; fallback uses dated evidence',()=>{
 const stamp=+new Date('2026-12-24T12:00:00');
 const old={...daily,id:stamp.toString(36)+'abcde',createdOn:undefined,repeatStart:undefined,doneOn:today};
 assert.equal(creationDay(old),'2026-12-24');
 const migrated=normalize({...EMPTY,tasks:[old]}).tasks[0];
 assert.equal(migrated.createdOn,'2026-12-24');
 assert.equal(migrated.repeatStart,'2026-12-24');
 assert.equal(calendarTasks([migrated],'2026-12-23').length,0);
 assert.equal(calendarTasks([migrated],'2026-12-24').length,1);
 assert.deepEqual(migrated.doneDates,[today]);
 assert.equal(creationDay({id:'import',doneOn:'2026-12-25'},today),'2026-12-25');
 assert.equal(creationDay({id:'import'},today),today);
});
test('completion dates survive recurring completions and undo only reverses that day',()=>{
 const first=toggleTask({...EMPTY,tasks:[daily]},daily.id,today);
 const next=toggleTask(first,daily.id,'2026-12-29');
 assert.ok(isDone(next.tasks[0],today));
 assert.ok(isDone(next.tasks[0],'2026-12-29'));
 assert.deepEqual(completionDates(next.tasks[0]),[today,'2026-12-29']);
 const undone=toggleTask(next,daily.id,'2026-12-29');
 assert.ok(isDone(undone.tasks[0],today));
 assert.equal(isDone(undone.tasks[0],'2026-12-29'),false);
 assert.equal(undone.balance,first.balance);
 assert.deepEqual(normalize(undone).tasks[0].doneDates,[today]);
});
test('new dates cannot be in the past but existing overdue tasks stay visible',()=>{
 assert.equal(validNewDate('2026-12-27',today),false);
 assert.equal(validNewDate(today,today),true);
 assert.equal(validNewDate('2026-02-30',today),false);
 assert.equal(parseQuickTask('Estudar 2026-12-27 às 15h',today).invalid,true);
 assert.equal(parseQuickTask('Estudar hoje às 15h',today).invalid,false);
 const overdue={...daily,repeat:[],deadline:'2026-12-27'};
 assert.equal(groupTasks([overdue],today)[0][0],'Atrasadas');
});
test('reminders respect creation, future start and completion history',()=>{
 const t={...daily,repeatStart:'2026-12-29',reminderMode:'before',reminderUnit:'hours',reminderOffset:1,doneDates:['2026-12-30']};
 const events=reminderOccurrences([t],+new Date('2026-12-27T00:00:00'),+new Date('2026-12-31T23:59:59'));
 assert.deepEqual(events.map(e=>e.occurrenceDay),['2026-12-29','2026-12-31']);
});
test('calendar month has only the required weeks',()=>{
 assert.equal(calendarDays('2026-12-28').length,35);
 assert.equal(calendarDays('2026-02-01').length,28);
 assert.equal(calendarDays('2026-08-01').length,42);
});

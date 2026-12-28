import test from 'node:test';
import assert from 'node:assert/strict';
import { reminderOccurrences, reminderConfigured, reminderMode, nativeReminderIds, reminderOffset } from '../src/reminderRules.js';
const d = (s)=>+new Date(s);
const event = (t,from='2026-12-28T00:00',until='2026-12-31T23:59')=>reminderOccurrences([{id:'1',title:'Task',...t}],d(from),d(until));
test('custom reminder date and legacy date-only default',()=>{
  assert.equal(reminderMode({remind:'2026-12-29'}),'custom');
  assert.equal(event({remind:'2026-12-29'})[0].at,d('2026-12-29T08:00'));
  assert.equal(event({remind:'2026-12-29',remindTime:'14:37'})[0].at,d('2026-12-29T14:37'));
  assert.equal(event({reminderMode:'none',remind:'2026-12-29'}).length,0);
});
test('relative minutes, hours and exact deadline',()=>{
  const t={reminderMode:'before',deadline:'2026-12-29',deadlineTime:'09:15'};
  const rel=(reminderOffset,reminderUnit)=>event({...t,reminderOffset,reminderUnit})[0].at;
  assert.equal(rel(45,'minutes'),d('2026-12-29T08:30'));
  assert.equal(rel(2,'hours'),d('2026-12-29T07:15'));
  assert.equal(rel(0,'minutes'),d('2026-12-29T09:15'));
  assert.equal(reminderConfigured({...t,deadlineTime:''}),false);
  assert.equal(reminderOffset({reminderOffset:-1}),30);
});
test('relative reminder crosses midnight, including recurring dates',()=>{
  const t={reminderMode:'before',deadlineTime:'00:15',reminderOffset:2,reminderUnit:'hours'};
  assert.equal(event({...t,deadline:'2026-12-29'})[0].at,d('2026-12-28T22:15'));
  const times=event({...t,repeat:[2]});
  assert.equal(times.length,1); assert.equal(times[0].occurrenceDay,'2026-12-29');
  assert.equal(times[0].at,d('2026-12-28T22:15'));
  assert.equal(event({...t,repeat:[2],doneOn:'2026-12-29'}).length,0);
  assert.equal(event({...t,deadline:'2026-12-29',done:true}).length,0);
});
test('recurrence starts at custom date and filters weekdays',()=>{
  const events=event({reminderMode:'custom',remind:'2026-12-29',remindTime:'12:20',repeat:[1,2,3]});
  assert.deepEqual(events.map(e=>e.at),[d('2026-12-29T12:20'),d('2026-12-30T12:20')]);
});
test('future one-off beyond recurring horizon and stable native identifiers',()=>{
  const t={id:'1',remind:'2027-06-01',remindTime:'12:20'};
  const events=reminderOccurrences([t],d('2026-12-28T00:00'),d('2027-01-31T00:00'),{includeDistant:true});
  assert.equal(events.length,1);
  assert.equal(nativeReminderIds(events,'user')[0].id,nativeReminderIds(events,'user')[0].id);
  assert.ok(nativeReminderIds(events,'user')[0].id>0);
  assert.equal(event(t).length,0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, normalize, toggleTask } from '../src/data.js';
import { parseQuickTask, calendarDays, calendarTasks, projectProgress, removeGoal, removeProject, unlockAchievements, normalizeProjects } from '../src/productivity.js';
const today='2026-12-28';
const project={id:'p',title:'Projeto de teste',desc:'',deadline:'2027-01-05',color:'blue',goals:[{id:'g',title:'Objetivo',done:false,deadline:''}]};
const task={id:'t',title:'Estudar',cats:['estudos'],repeat:[],priority:1,deadline:today,deadlineTime:'14:00',done:false,projectId:'p',goalId:'g',subs:[{id:'s',title:'Ler',doneOn:today}]};
test('quick task understands Portuguese and English dates, times and priority',()=>{
 assert.deepEqual(parseQuickTask('Estudar amanhã às 15h !alta',today),{title:'Estudar',deadline:'2026-12-29',deadlineTime:'15:00',priority:2,invalid:false});
 assert.deepEqual(parseQuickTask('Study tomorrow at 3:30 pm !high',today),{title:'Study',deadline:'2026-12-29',deadlineTime:'15:30',priority:2,invalid:false});
 assert.equal(parseQuickTask('Reunião sexta às 9',today).deadline,'2027-01-01');
 assert.equal(parseQuickTask('Reunião sexta às 9',today).deadlineTime,'09:00');
 assert.equal(parseQuickTask('Comprar 2 livros',today).title,'Comprar 2 livros');
 assert.equal(parseQuickTask('Revisar 05/01 18:30',today).deadline,'2027-01-05');
 assert.equal(parseQuickTask('Reunião 25h',today).invalid,true);
 assert.equal(parseQuickTask('Reunião 31/02',today).invalid,true);
});
test('calendar has the required month cells or seven week cells, handles deadlines and recurring weekdays',()=>{
 assert.equal(calendarDays(today).length,35);
 assert.deepEqual(calendarDays(today,true,today),['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02']);
 const r={...task,id:'r',deadline:'',deadlineTime:'08:00',repeat:[1]};
 assert.deepEqual(calendarTasks([task,r],today).map(t=>t.id),['r','t']);
 assert.deepEqual(calendarTasks([task,r],'2026-12-29'),[]);
});
test('normalizes projects and task links, keeps legacy data',()=>{
 const old=normalize({...EMPTY,tasks:[{...task,projectId:'missing'}]});
 assert.equal(old.tasks[0].projectId,''); assert.deepEqual(old.projects,[]);
 const d=normalize({...EMPTY,projects:[project,{...project,id:'x',deadline:'2026-02-30'}],tasks:[task]});
 assert.equal(d.tasks[0].goalId,'g');assert.equal(d.projects[1].deadline,'');
 assert.equal(normalizeProjects([project,project]).length,1);
});
test('project and goal removal detach tasks without deleting them',()=>{
 const d={...EMPTY,projects:[project],tasks:[task]};
 const noGoal=removeGoal(d,'p','g');
 assert.equal(noGoal.tasks[0].goalId,'');assert.equal(noGoal.tasks[0].projectId,'p');
 const noProject=removeProject(d,'p');assert.equal(noProject.tasks.length,1);assert.equal(noProject.tasks[0].projectId,'');assert.equal(noProject.tasks[0].subs.length,1);
});
test('project progress and medal unlocks persist through undo and normalization',()=>{
 const d={...EMPTY,projects:[project],tasks:[task]};
 assert.deepEqual(projectProgress(project,[task],today),{tasks:1,done:0,subtasks:1,subDone:1,goals:1,finished:0,total:2,completed:0,percent:0});
 const completed=toggleTask(d,'t',today);
 const earned=unlockAchievements(completed,today,'2026-12-28T12:00:00.000Z');
 assert.equal(earned.achievements.first,'2026-12-28T12:00:00.000Z');
 assert.equal(unlockAchievements(earned,today),earned);
 assert.equal(normalize(toggleTask(earned,'t',today)).achievements.first,earned.achievements.first);
 const goalDone={...completed,projects:[{...project,goals:[{...project.goals[0],done:true}]}]};
 assert.ok(unlockAchievements(goalDone,today).achievements.project);
 assert.ok(unlockAchievements(goalDone,today).achievements.goal);
});
test('medals use historical streaks and never grant duks',()=>{
 const d={...EMPTY,log:{'2026-12-20':1,'2026-12-21':1,'2026-12-22':1}};
 const next=unlockAchievements(d,today);assert.ok(next.achievements.streak3);assert.equal(next.balance,0);assert.equal(next.achievements.streak7,undefined);
});

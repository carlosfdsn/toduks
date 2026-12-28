import { recurringOccurrence, completionDates, validDay } from './schedule.js';
import { dayKey, shift, toDate, validTime, isSubDone } from './data.js';

const text = (v, max=300) => typeof v==='string'?v.trim().slice(0,max):'';
const arr = v => Array.isArray(v)?v:[];
const unique = (items) => [...new Map(items.map(x=>[x.id,x])).values()];
export const PROJECT_COLORS=['amber','blue','green','violet','rose','cyan'];
export function validDate(v) {
  if (typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)) return '';
  const d=toDate(v); return Number.isFinite(+d)&&dayKey(d)===v?v:'';
}
export function normalizeProjects(value) {
  return unique(arr(value).filter(p=>p&&text(p.id)&&text(p.title)).map(p=>({
    id:text(p.id),title:text(p.title),desc:text(p.desc,2000),deadline:validDate(p.deadline),color:PROJECT_COLORS.includes(p.color)?p.color:'amber',
    goals:unique(arr(p.goals).filter(g=>g&&text(g.id)&&text(g.title)).map(g=>({id:text(g.id),title:text(g.title),deadline:validDate(g.deadline),done:g.done===true}))),
  })));
}
export function projectLink(task, projects) {
  const project=projects.find(p=>p.id===task.projectId);
  return {projectId:project?.id||'',goalId:project?.goals.some(g=>g.id===task.goalId)?task.goalId:''};
}
export function removeProject(data,id) {
  return {...data,projects:(data.projects||[]).filter(p=>p.id!==id),tasks:data.tasks.map(t=>t.projectId===id?{...t,projectId:'',goalId:''}:t)};
}
export function removeGoal(data,projectId,goalId) {
  return {...data,projects:data.projects.map(p=>p.id===projectId?{...p,goals:p.goals.filter(g=>g.id!==goalId)}:p),tasks:data.tasks.map(t=>t.projectId===projectId&&t.goalId===goalId?{...t,goalId:''}:t)};
}
// A recurring task counts for project progress after at least one recorded completion.
export const projectTaskDone = t => t.repeat?.length ? completionDates(t).length>0 : !!t.done;
export function projectProgress(project,tasks,today) {
  const own=tasks.filter(t=>t.projectId===project.id), done=own.filter(projectTaskDone).length;
  const subs=own.flatMap(t=>(t.subs||[]).map(s=>isSubDone(t,s,today)));
  const goals=project.goals||[], finished=goals.filter(g=>g.done).length;
  const total=own.length+goals.length, completed=done+finished;
  return {tasks:own.length,done,subtasks:subs.length,subDone:subs.filter(Boolean).length,goals:goals.length,finished,total,completed,percent:total?Math.round(completed/total*100):0};
}
export function calendarDays(month,week=false,selected=month) {
  const first=week?toDate(selected):new Date(toDate(month).getFullYear(),toDate(month).getMonth(),1,12);
  const start=shift(dayKey(first),-first.getDay());
  const last=new Date(first.getFullYear(),first.getMonth()+1,0,12).getDate();
  return Array.from({length:week?7:Math.ceil((first.getDay()+last)/7)*7},(_,i)=>shift(start,i));
}
export function calendarTasks(tasks, date) {
  return tasks.filter(t=>t.repeat?.length ? recurringOccurrence(t,date) : t.deadline===date)
    .sort((a,b)=>(validTime(a.deadlineTime)||'24:00').localeCompare(validTime(b.deadlineTime)||'24:00')||b.priority-a.priority||a.title.localeCompare(b.title));
}
const weekdays=['domingo','segunda','terca','quarta','quinta','sexta','sabado','sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// Parse only recognizable scheduling tokens. Unknown text stays in the title.
export function parseQuickTask(raw,today=dayKey()) {
  let title=String(raw||'').trim(),deadline='',deadlineTime='',priority=null,invalid=false;
  function take(regex,fn) {
    const match=regex.exec(title); if(!match)return false;
    const value=fn(match); if(value===false){invalid=true;return false;}
    title=(title.slice(0,match.index)+' '+title.slice(match.index+match[0].length)).trim();return true;
  }
  take(/(?:^|\s)(?:!|prioridade\s+|priority\s+)(alta|m[eé]dia|baixa|high|medium|low)(?=\s|$)/i,m=>{priority=['alta','high'].includes(fold(m[1]))?2:['baixa','low'].includes(fold(m[1]))?0:1;});
  let explicit=take(/(?:^|\s)(?:(?:em|on|dia)\s+)?(\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}(?:\/\d{4})?)(?=\s|$)/i,m=>{
    if(m[1].includes('-'))deadline=validDate(m[1]);
    else {const [d,mo,y]=m[1].split('/');deadline=validDate((y||today.slice(0,4))+'-'+mo.padStart(2,'0')+'-'+d.padStart(2,'0'));if(!y&&deadline&&deadline<today)deadline=validDate((Number(today.slice(0,4))+1)+deadline.slice(4));}
    return !!deadline;
  });
  if(!explicit&&!invalid) explicit=take(/(?:^|\s)(hoje|amanh[ãa]|today|tomorrow)(?=\s|$)/i,m=>{deadline=shift(today,['amanha','tomorrow'].includes(fold(m[1]))?1:0);});
  if(!explicit&&!invalid) take(/(?:^|\s)(?:(?:na|no|on|pr[oó]xim[oa]|next)\s+)?(domingo|segunda(?:-feira)?|ter[çc]a(?:-feira)?|quarta(?:-feira)?|quinta(?:-feira)?|sexta(?:-feira)?|s[áa]bado|sunday|monday|tuesday|wednesday|thursday|friday|saturday)(?=\s|$)/i,m=>{
    const day=weekdays.indexOf(fold(m[1]).replace('-feira',''))%7;deadline=shift(today,((day-toDate(today).getDay()+7)%7)||7);
  });
  take(/(?:^|\s)(?:(?:[àa]s|at)\s+(\d{1,2})(?:h(\d{2})?|:(\d{2}))?(?:\s*(am|pm))?|(\d{1,2})(?:(?:h(\d{2})?|:(\d{2}))(?:\s*(am|pm))?|\s*(am|pm)))(?=\s|$)/i,m=>{
    let h=Number(m[1]||m[5]);const minutes=Number(m[2]||m[3]||m[6]||m[7]||0), meridian=m[4]||m[8]||m[9];
    if(meridian){if(h<1||h>12)return false;h=h%12+(meridian.toLowerCase()==='pm'?12:0);}
    if(h>23||minutes>59)return false;deadlineTime=String(h).padStart(2,'0')+':'+String(minutes).padStart(2,'0');deadline||=today;
  });
  if(deadline&&deadline<today)invalid=true;
  return {title:title.replace(/\s+/g,' ').trim().slice(0,300),deadline,deadlineTime,priority,invalid};
}
export const ACHIEVEMENTS=[
  {id:'first',icon:'check',title:'Primeiro passo',desc:'Conclua 1 tarefa.',metric:'completed',target:1,tier:'bronze'},
  {id:'ten',icon:'check',title:'Em movimento',desc:'Conclua 10 tarefas.',metric:'completed',target:10,tier:'silver'},
  {id:'fifty',icon:'check',title:'Produtividade!',desc:'Conclua 50 tarefas.',metric:'completed',target:50,tier:'gold'},
  {id:'hundred',icon:'crown',title:'Mestre das tarefas',desc:'Conclua 100 tarefas.',metric:'completed',target:100,tier:'gold'},
  {id:'streak3',icon:'flame',title:'Ritmo constante',desc:'Conclua tarefas por 3 dias consecutivos.',metric:'streak',target:3,tier:'bronze'},
  {id:'streak7',icon:'flame',title:'Semana de ouro',desc:'Conclua tarefas por 7 dias consecutivos.',metric:'streak',target:7,tier:'gold'},
  {id:'streak30',icon:'flame',title:'Disciplina de ferro',desc:'Conclua tarefas por 30 dias consecutivos.',metric:'streak',target:30,tier:'gold'},
  {id:'sub10',icon:'list',title:'Detalhista',desc:'Conclua 10 subtarefas.',metric:'subtasks',target:10,tier:'silver'},
  {id:'goal',icon:'target',title:'Na direção certa',desc:'Conclua 1 objetivo de projeto.',metric:'goals',target:1,tier:'bronze'},
  {id:'project',icon:'folder',title:'Missão cumprida',desc:'Conclua 1 projeto com tarefas ou objetivos.',metric:'projects',target:1,tier:'gold'},
  {id:'redeem',icon:'gift',title:'Recompensa merecida',desc:'Resgate 1 recompensa.',metric:'redeemed',target:1,tier:'silver'},
  {id:'duks',icon:'coins',title:'Colecionador de duks',desc:'Acumule um saldo de 10.000 duks.',metric:'balance',target:10000,tier:'gold'},
];
export function achievementMetrics(data,today) {
  const days=Object.keys(data.log||{}).filter(k=>validDate(k)&&data.log[k]>0).sort();let run=0,best=0,prev='';
  for(const date of days){run=prev&&shift(prev,1)===date?run+1:1;best=Math.max(best,run);prev=date;}
  const projects=data.projects||[];
  return {completed:Math.max(days.reduce((total,k)=>total+data.log[k],0),data.tasks.filter(projectTaskDone).length),streak:best,subtasks:data.tasks.reduce((n,t)=>n+(t.subs||[]).filter(s=>!!s.doneOn).length,0),goals:projects.reduce((n,p)=>n+p.goals.filter(g=>g.done).length,0),projects:projects.filter(p=>{const s=projectProgress(p,data.tasks,today);return s.total>0&&s.percent===100;}).length,redeemed:data.rewards.filter(r=>r.redeemed).length,balance:data.balance};
}
export function normalizeAchievements(value) {
  return Object.fromEntries(ACHIEVEMENTS.filter(a=>typeof value?.[a.id]==='string'&&Number.isFinite(Date.parse(value[a.id]))).map(a=>[a.id,value[a.id]]));
}
export function unlockAchievements(data,today,at=new Date().toISOString()) {
  const metrics=achievementMetrics(data,today), existing=data.achievements||{};
  const unlocked=ACHIEVEMENTS.filter(a=>!existing[a.id]&&metrics[a.metric]>=a.target);
  if(!unlocked.length)return data;
  return {...data,achievements:{...existing,...Object.fromEntries(unlocked.map(a=>[a.id,at]))}};
}

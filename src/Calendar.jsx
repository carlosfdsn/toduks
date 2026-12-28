import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Check, FolderKanban, Target } from 'lucide-react';
import { t as tr, locale } from './i18n.js';
import { dayKey, toDate, shift, isDone } from './data.js';
import { calendarDays, calendarTasks } from './productivity.js';
import { box, PriorityDot } from './ui.jsx';

const monthStart=d=>dayKey(new Date(toDate(d).getFullYear(),toDate(d).getMonth(),1,12));
const monthShift=(d,n)=>dayKey(new Date(toDate(d).getFullYear(),toDate(d).getMonth()+n,1,12));
const fmt=(date,options)=>toDate(date).toLocaleDateString(locale(),options);
export default function Calendar({tasks,projects=[],today,onOpen,onAdd,onProject}) {
  const [selected,setSelected]=useState(today),[month,setMonth]=useState(monthStart(today)),[mode,setMode]=useState('month');
  const days=calendarDays(month,mode==='week',selected), agenda=calendarTasks(tasks,selected);
  const milestones=date=>projects.flatMap(p=>[...(p.deadline===date?[{id:p.id,projectId:p.id,title:p.title,kind:'project'}]:[]),...p.goals.filter(g=>g.deadline===date).map(g=>({id:g.id,projectId:p.id,title:g.title,kind:'goal',done:g.done}))]);
  const select=d=>{setSelected(d);setMonth(monthStart(d));};
  const navigate=n=>{if(mode==='week')select(shift(selected,n*7));else{const next=monthShift(month,n);setMonth(next);setSelected(next);}};
  const heading=mode==='week'?fmt(days[0],{day:'numeric',month:'short'})+' – '+fmt(days[6],{day:'numeric',month:'short',year:'numeric'}):fmt(month,{month:'long',year:'numeric'});
  return <section className={box+' p-4 space-y-3'} aria-label={tr('Calendário')}>
    <div className="flex items-center justify-between gap-2"><h2 className="font-display text-base font-bold flex items-center gap-2"><CalendarDays size={17} className="text-amb"/>{tr('Calendário')}</h2>
      <button className="text-xs text-amb font-semibold" type="button" onClick={()=>select(today)}>{tr('Hoje')}</button></div>
    <div className="flex gap-1 text-xs bg-bg p-1 rounded-lg border border-line">{[['month','Mês'],['week','Semana']].map(([v,l])=><button type="button" key={v} onClick={()=>setMode(v)} aria-pressed={mode===v} className={'flex-1 rounded-md px-2 py-1.5 '+(mode===v?'bg-line font-semibold':'text-mute')}>{tr(l)}</button>)}</div>
    <div className="flex items-center justify-between gap-1"><button type="button" aria-label={tr('Período anterior')} onClick={()=>navigate(-1)} className="p-1.5 rounded-md hover:bg-line"><ChevronLeft size={17}/></button><span className="capitalize text-xs font-semibold text-center">{heading}</span><button type="button" aria-label={tr('Próximo período')} onClick={()=>navigate(1)} className="p-1.5 rounded-md hover:bg-line"><ChevronRight size={17}/></button></div>
    <div className="grid grid-cols-7 gap-1 text-center">
      {Array.from({length:7},(_,i)=><span className="text-[10px] text-mute pb-1" key={i}>{fmt(shift('2026-01-04',i),{weekday:'short'}).replace('.','')}</span>)}
      {days.map(d=>{const entries=[...calendarTasks(tasks,d),...milestones(d)],on=d===selected,dim=d.slice(0,7)!==month.slice(0,7);
        return <button type="button" key={d} aria-pressed={on} aria-label={fmt(d,{dateStyle:'full'})+' · '+entries.length+' '+tr('Compromissos')} title={fmt(d,{dateStyle:'full'})} onClick={()=>select(d)}
          className={'relative flex flex-col items-center justify-center rounded-lg aspect-square min-h-8 text-xs gap-0.5 '+(on?'bg-amb text-[#111113] font-bold':d===today?'border border-amb text-amb font-semibold':dim?'text-mute/50 hover:bg-line':'hover:bg-line')}>
          {toDate(d).getDate()}<span className="flex h-1 gap-0.5">{entries.slice(0,3).map((t,i)=><span key={i} className={'w-1 h-1 rounded-full '+(on?'bg-[#111113]':t.kind?'bg-violet-500':t.priority===2?'bg-red-500':t.priority===0?'bg-mute':'bg-amb')}/>)}</span>
        </button>})}
    </div>
    <div className="border-t border-line pt-3 space-y-2">
      <div className="flex items-center justify-between gap-2"><h3 className="text-xs font-semibold capitalize">{fmt(selected,{weekday:'long',day:'numeric',month:'short'})}</h3><button type="button" aria-label={tr('Adicionar tarefa nesta data')} title={tr('Adicionar tarefa nesta data')} className="p-1.5 rounded-md bg-line" onClick={()=>onAdd(selected)}><Plus size={15}/></button></div>
      <div className="space-y-1 max-h-48 overflow-y-auto">
      {agenda.map(t=><button type="button" key={t.id} className="w-full rounded-md p-2 hover:bg-line flex items-center gap-2 text-left" onClick={()=>onOpen(t.id)}>{isDone(t,selected)?<Check size={13} className="text-green-500 shrink-0"/>:<PriorityDot priority={t.priority}/>}<span className="flex-1 min-w-0 truncate text-xs">{t.title}</span><span className="text-[10px] text-mute font-mono shrink-0">{t.deadlineTime||'—'}</span></button>)}
      {milestones(selected).map(m=><button type="button" key={m.kind+':'+m.id} onClick={()=>onProject(m.projectId)} className="w-full rounded-md p-2 hover:bg-line flex items-center gap-2 text-left text-xs">{m.done?<Check size={13} className="text-green-500 shrink-0"/>:m.kind==='project'?<FolderKanban size={13} className="text-violet-500 shrink-0"/>:<Target size={13} className="text-violet-500 shrink-0"/>}<span className="flex-1 truncate">{m.title}</span><span className="text-[10px] text-mute">{tr(m.kind==='project'?'Projeto':'Objetivo')}</span></button>)}
      {!agenda.length&&!milestones(selected).length&&<p className="text-xs text-mute py-2">{tr('Nenhum compromisso nesta data.')}</p>}
      </div>
    </div>
  </section>;
}

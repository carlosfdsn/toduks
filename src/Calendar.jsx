import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Plus, Check, FolderKanban, Target, Maximize2, Minimize2, Minus, CalendarDays } from 'lucide-react';
import { t as tr, locale } from './i18n.js';
import { dayKey, toDate, shift, isDone, isDue } from './data.js';
import { calendarDays, calendarTasks, projectProgress } from './productivity.js';
import { box, PriorityDot } from './ui.jsx';

const monthStart=d=>dayKey(new Date(toDate(d).getFullYear(),toDate(d).getMonth(),1,12));
const monthShift=(d,n)=>dayKey(new Date(toDate(d).getFullYear(),toDate(d).getMonth()+n,1,12));
const fmt=(date,options)=>toDate(date).toLocaleDateString(locale(),options);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const compactButton='grid place-items-center w-7 h-7 shrink-0 rounded-md text-mute hover:text-fg hover:bg-line disabled:opacity-30';
const storageKey='toduks:calendar-minimized';
const readMinimized=()=>{try{return localStorage.getItem(storageKey)==='1'}catch{return false}};

export default function Calendar({tasks,projects=[],today,onOpen,onAdd,onProject,onToggle,openRequest=0,showCompact=true}) {
  const [selected,setSelected]=useState(today),[month,setMonth]=useState(monthStart(today)),[mode,setMode]=useState('month');
  const [minimized,setMinimized]=useState(readMinimized),[agendaOpen,setAgendaOpen]=useState(false);
  const dialog=useRef(null),previousRequest=useRef(openRequest);
  const id=useId();
  const maximize=()=>{if(!dialog.current?.open)dialog.current?.showModal();};
  const minimize=()=>{setMinimized(v=>{const next=!v;try{localStorage.setItem(storageKey,next?'1':'0')}catch{}return next;});};
  useEffect(()=>{if(openRequest!==previousRequest.current){previousRequest.current=openRequest;maximize();}},[openRequest]);
  const days=calendarDays(month,mode==='week',selected), agenda=calendarTasks(tasks,selected);
  const milestones=date=>projects.flatMap(p=>[...(p.deadline===date?[{id:p.id,projectId:p.id,title:p.title,kind:'project',done:projectProgress(p,tasks,today).percent===100}]:[]),...p.goals.filter(g=>g.deadline===date).map(g=>({id:g.id,projectId:p.id,title:g.title,kind:'goal',done:g.done}))]);
  const commitments=milestones(selected);
  const done=agenda.filter(t=>isDone(t,selected)).length+commitments.filter(m=>m.done).length;
  const total=agenda.length+commitments.length, percent=total?Math.round(done/total*100):0;
  const select=d=>{setSelected(d);setMonth(monthStart(d));};
  const navigate=n=>{if(mode==='week')select(shift(selected,n*7));else{const next=monthShift(month,n);setMonth(next);setSelected(next);}};
  const heading=mode==='week'?fmt(days[0],{day:'numeric',month:'short'})+' – '+fmt(days[6],{day:'numeric',month:'short',year:'numeric'}):cap(fmt(month,{month:'long',year:'numeric'}));
  const action=fn=>{if(dialog.current?.open)dialog.current.close();fn();};
  const modes=()=> <div className="flex items-center gap-1 text-[11px] font-semibold">
    {[['month','Mês'],['week','Semana']].map(([v,l])=><button type="button" key={v} onClick={()=>setMode(v)} aria-pressed={mode===v} className={'px-2 py-1 rounded-md '+(mode===v?'bg-line text-fg':'text-mute hover:text-fg')}>{tr(l)}</button>)}
    <button type="button" onClick={()=>select(today)} className="px-1.5 py-1 text-amb rounded-md hover:bg-line">{tr('Hoje')}</button>
  </div>;
  const grid=large=><div className="space-y-2 min-w-0">
    <div className="flex items-center justify-between gap-1">
      <button type="button" aria-label={tr('Período anterior')} onClick={()=>navigate(-1)} className={compactButton}><ChevronLeft size={16}/></button>
      <span className={large?'text-sm font-semibold text-center':'text-xs font-semibold text-center'} aria-live="polite">{heading}</span>
      <button type="button" aria-label={tr('Próximo período')} onClick={()=>navigate(1)} className={compactButton}><ChevronRight size={16}/></button>
    </div>
    <div className="grid grid-cols-7 gap-0.5 text-center">
      {Array.from({length:7},(_,i)=><span className="text-[10px] font-semibold text-mute pb-1" key={i}>{fmt(shift('2026-01-04',i),{weekday:'short'}).replace('.','')}</span>)}
      {days.map(d=>{
        const entries=[...calendarTasks(tasks,d),...milestones(d)],on=d===selected,dim=d.slice(0,7)!==month.slice(0,7),past=d<today;
        return <button type="button" key={d} aria-pressed={on} aria-current={d===today?'date':undefined} aria-label={fmt(d,{dateStyle:'full'})+' · '+entries.length+' '+tr('Compromissos')} title={fmt(d,{dateStyle:'full'})} onClick={()=>select(d)}
          className={'relative flex flex-col items-center justify-center rounded-lg font-semibold tabular-nums gap-0.5 transition-colors '+(large?'h-12 sm:h-14 text-sm':'h-8 lg:h-7 text-[12px]')+' '+(on?'bg-amb text-[#111113]':d===today?'ring-1 ring-inset ring-amb text-amb':dim||past?'text-mute hover:bg-line':'text-fg hover:bg-line')}>
          {toDate(d).getDate()}<span className="flex h-1 gap-0.5">{entries.slice(0,3).map((t,i)=><span key={i} className={'w-1 h-1 rounded-full '+(on?'bg-[#111113]':t.kind?'bg-violet-500':t.priority===2?'bg-red-500':t.priority===0?'bg-mute':'bg-amb')}/>)}</span>
        </button>
      })}
    </div>
  </div>;
  const list=large=><div className={'space-y-1 overflow-y-auto '+(large?'max-h-[50vh]':'max-h-48')}>
    {agenda.map(t=>{const checked=isDone(t,selected),canToggle=selected===today&&isDue(t,today);
      return <div key={t.id} className="flex items-center gap-2 rounded-md hover:bg-line px-1.5 py-1">
        {canToggle?<button type="button" role="checkbox" aria-label={tr('Concluir tarefa')+': '+t.title} aria-checked={checked} onClick={e=>onToggle(t.id,e)} className={'w-5 h-5 rounded border grid place-items-center shrink-0 '+(checked?'bg-amb text-[#111113] border-amb':'border-mute')}>{checked&&<Check size={13}/>}</button>:checked?<Check size={14} className="text-green-500 shrink-0"/>:<PriorityDot priority={t.priority}/>}
        <button type="button" className="flex-1 min-w-0 text-left py-1 flex items-center gap-2" onClick={()=>action(()=>onOpen(t.id))}><span className={'flex-1 min-w-0 truncate text-xs '+(checked?'line-through text-mute':'')}>{t.title}</span><span className="text-[10px] text-mute font-mono shrink-0">{t.deadlineTime||'—'}</span></button>
      </div>})}
    {commitments.map(m=><button type="button" key={m.kind+':'+m.id} onClick={()=>action(()=>onProject(m.projectId))} className="w-full rounded-md p-2 hover:bg-line flex items-center gap-2 text-left text-xs">{m.done?<Check size={13} className="text-green-500 shrink-0"/>:m.kind==='project'?<FolderKanban size={13} className="text-violet-500 shrink-0"/>:<Target size={13} className="text-violet-500 shrink-0"/>}<span className="flex-1 truncate">{m.title}</span><span className="text-[10px] text-mute">{tr(m.kind==='project'?'Projeto':'Objetivo')}</span></button>)}
    {!total&&<p className="text-xs text-mute py-2">{tr('Nenhum compromisso nesta data.')}</p>}
  </div>;
  const daily=large=><div className="space-y-2 min-w-0">
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-xs font-semibold">{cap(fmt(selected,{weekday:'long',day:'numeric',month:'short'}))}</h3>
      <button type="button" aria-label={tr('Adicionar tarefa nesta data')} disabled={selected<today} title={tr(selected<today?'Não é possível agendar em datas passadas.':'Adicionar tarefa nesta data')} className={compactButton+' bg-line'} onClick={()=>action(()=>onAdd(selected))}><Plus size={15}/></button>
    </div>
    <div className="flex items-center justify-between text-xs text-mute"><span>{done} {tr('de')} {total} {tr('concluídas')}</span><strong className="text-amb font-mono">{percent}%</strong></div>
    <div role="progressbar" aria-label={tr('Progresso diário')} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-1.5 bg-line rounded-full overflow-hidden"><div className="bg-amb h-full rounded-full transition-all" style={{width:percent+'%'}}/></div>
    {large?list(true):<><button type="button" aria-expanded={agendaOpen} aria-controls={id} onClick={()=>setAgendaOpen(v=>!v)} className="w-full flex items-center justify-between text-[11px] text-mute hover:text-fg pt-1"><span>{tr('Agenda do dia')}</span><ChevronDown size={14} className={'transition-transform '+(agendaOpen?'rotate-180':'')}/></button>{agendaOpen&&<div id={id}>{list(false)}</div>}</>}
  </div>;
  return <>
    {showCompact&&<section className={box+' p-3 space-y-2'} aria-label={tr('Calendário')}>
      <div className="flex items-center justify-between gap-1">
        <h2 className="font-display text-sm font-bold min-w-0">{tr('Calendário')}</h2>
        <div className="flex items-center gap-0.5">
          {!minimized&&modes()}
          <button type="button" aria-label={tr('Maximizar calendário')} title={tr('Maximizar calendário')} onClick={maximize} className={compactButton+' !w-6'}><Maximize2 size={13}/></button>
          <button type="button" aria-label={tr(minimized?'Restaurar calendário':'Minimizar calendário')} title={tr(minimized?'Restaurar calendário':'Minimizar calendário')} aria-expanded={!minimized} onClick={minimize} className={compactButton+' !w-6'}>{minimized?<ChevronDown size={15}/>:<Minus size={15}/>}</button>
        </div>
      </div>
      {!minimized&&<>{grid(false)}<div className="border-t border-line pt-3">{daily(false)}</div></>}
    </section>}
    <dialog ref={dialog} aria-label={tr('Calendário ampliado')} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}} className="m-auto w-[calc(100%-1.5rem)] max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-line bg-card text-fg p-4 sm:p-5 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-line mb-4"><h2 className="font-display font-bold text-base flex items-center gap-2"><CalendarDays size={18} className="text-amb"/>{tr('Calendário')}</h2><div className="flex items-center gap-2">{modes()}<button type="button" className={compactButton} onClick={()=>dialog.current.close()} aria-label={tr('Fechar calendário ampliado')}><Minimize2 size={17}/></button></div></div>
      <div className="grid md:grid-cols-[1.25fr_1fr] gap-5">{grid(true)}<div className="border-t md:border-t-0 md:border-l border-line pt-4 md:pt-0 md:pl-5">{daily(true)}</div></div>
    </dialog>
  </>;
}

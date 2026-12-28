import { validNewDate } from './schedule.js';
import { useState } from 'react';
import { FolderKanban, Plus, Check, Pencil, Target, ChevronLeft, CalendarDays, ListChecks } from 'lucide-react';
import { t as tr } from './i18n.js';
import { uid, dayKey } from './data.js';
import { PROJECT_COLORS, projectProgress } from './productivity.js';
import { box, primary, textField, secondary, Del, brDate } from './ui.jsx';
const COLORS={amber:'bg-amber-500',blue:'bg-blue-500',green:'bg-emerald-500',violet:'bg-violet-500',rose:'bg-rose-500',cyan:'bg-cyan-500'};
export function ProjectDot({color}){return <span className={'inline-block w-2 h-2 rounded-full shrink-0 '+(COLORS[color]||COLORS.amber)}/>;}
export function ProjectPicker({projects,value,onChange}) {
  const p=projects.find(p=>p.id===value.projectId);
  return <div className="space-y-2">
    <label className="text-xs font-semibold text-mute flex gap-2 items-center"><FolderKanban size={14}/>{tr('Projeto')}</label>
    <select aria-label={tr('Projeto')} className={textField} value={p?.id||''} onChange={e=>onChange({projectId:e.target.value,goalId:''})}><option value="">{tr('Sem projeto')}</option>{projects.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select>
    {!!p?.goals.length&&<select aria-label={tr('Objetivo')} className={textField} value={value.goalId||''} onChange={e=>onChange({goalId:e.target.value})}><option value="">{tr('Sem objetivo')}</option>{p.goals.map(g=><option key={g.id} value={g.id}>{g.title}</option>)}</select>}
  </div>;
}
function ProjectForm({value,onSave,onCancel}) {
  const [draft,setDraft]=useState(value||{title:'',desc:'',deadline:'',color:'amber',goals:[]});
  const patch=p=>setDraft(v=>({...v,...p}));
  return <form className={box+' p-4 space-y-3'} onSubmit={e=>{e.preventDefault();if(draft.title.trim()&&(draft.deadline===value?.deadline||validNewDate(draft.deadline,dayKey())))onSave({...draft,title:draft.title.trim(),id:draft.id||uid()});}}>
    <h3 className="font-semibold">{tr(value?'Editar projeto':'Novo projeto')}</h3>
    <input required value={draft.title} autoFocus maxLength={120} onChange={e=>patch({title:e.target.value})} placeholder={tr('Nome do projeto')} aria-label={tr('Nome do projeto')} className={textField}/>
    <textarea value={draft.desc} maxLength={2000} rows={3} onChange={e=>patch({desc:e.target.value})} placeholder={tr('Descrição do projeto')} aria-label={tr('Descrição do projeto')} className="w-full rounded-xl border border-line bg-bg p-3 text-sm"/>
    <label className="block text-xs text-mute">{tr('Prazo do projeto')}<input type="date" min={dayKey()} value={draft.deadline} onChange={e=>{if(validNewDate(e.target.value,dayKey()))patch({deadline:e.target.value})}} className={textField+' mt-1'}/></label>
    <div className="flex gap-2" role="group" aria-label={tr('Cor do projeto')}>{PROJECT_COLORS.map(c=><button key={c} type="button" aria-label={tr('Cor do projeto')+': '+c} aria-pressed={draft.color===c} onClick={()=>patch({color:c})} className={'w-8 h-8 rounded-full grid place-items-center '+COLORS[c]}>{draft.color===c&&<Check size={18} className="text-white"/>}</button>)}</div>
    <div className="flex justify-end gap-2"><button type="button" className={secondary} onClick={onCancel}>{tr('Cancelar')}</button><button className={primary+' px-4 py-2 text-sm'} disabled={!draft.title.trim()}>{tr('Salvar')}</button></div>
  </form>;
}
function GoalForm({initial,onSave,onCancel}) {
  const [title,setTitle]=useState(initial?.title||''),[deadline,setDeadline]=useState(initial?.deadline||'');
  return <form className="space-y-2 rounded-lg border border-line bg-bg p-3" onSubmit={e=>{e.preventDefault();if(title.trim()&&(deadline===initial?.deadline||validNewDate(deadline,dayKey())))onSave({...initial,id:initial?.id||uid(),title:title.trim(),deadline,done:initial?.done||false});}}>
    <input value={title} onChange={e=>setTitle(e.target.value)} maxLength={120} required autoFocus placeholder={tr('Nome do objetivo')} aria-label={tr('Nome do objetivo')} className={textField}/>
    <label className="block text-xs text-mute">{tr('Prazo do objetivo')}<input type="date" min={dayKey()} className={textField+' mt-1'} value={deadline} onChange={e=>{if(validNewDate(e.target.value,dayKey()))setDeadline(e.target.value)}}/></label>
    <div className="flex justify-end gap-2"><button type="button" onClick={onCancel} className={secondary}>{tr('Cancelar')}</button><button disabled={!title.trim()} className={primary+' px-4 py-2 text-sm'}>{tr('Salvar')}</button></div>
  </form>;
}
function Progress({p}) {return <div className="space-y-2">
  <div className="flex justify-between text-xs text-mute"><span>{tr('Progresso do projeto')}</span><strong className="text-amb font-mono">{p.percent}%</strong></div>
  <div className="bg-line h-2 rounded-full overflow-hidden" role="progressbar" aria-label={tr('Progresso do projeto')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.percent}><div className="bg-amb h-full rounded-full transition-all" style={{width:p.percent+'%'}}/></div>
  <div className="grid grid-cols-3 gap-2 text-center">{[['Tarefas',p.done,p.tasks],['Subtarefas',p.subDone,p.subtasks],['Objetivos',p.finished,p.goals]].map(([label,a,b])=><div key={label} className="rounded-lg border border-line bg-bg p-2"><div className="font-mono font-semibold text-sm">{a}/{b}</div><div className="text-[10px] text-mute">{tr(label)}</div></div>)}</div>
</div>;}
export default function Projects({projects,tasks,today,selected,onSelect,onSave,onDelete,onGoal,onRemoveGoal,onAddTask,renderTasks}) {
  const [form,setForm]=useState(null),[goalForm,setGoalForm]=useState(null);
  const current=projects.find(p=>p.id===selected);
  const choose=id=>{onSelect(id);setForm(null);setGoalForm(null);};
  function save(p){onSave(p);choose(p.id);}
  if(!current)return <section className="space-y-4">
    <div className="flex items-center justify-between"><h2 className="font-display text-xl font-bold">{tr('Projetos')}</h2><button type="button" onClick={()=>setForm('new')} className={primary+' flex items-center gap-1 px-3 py-2 text-sm'}><Plus size={17}/>{tr('Novo projeto')}</button></div>
    {form==='new'&&<ProjectForm onSave={save} onCancel={()=>setForm(null)}/>}
    <div className="grid sm:grid-cols-2 gap-3">{projects.map(p=><button type="button" key={p.id} className={box+' p-4 space-y-3 text-left hover:!border-amb'} onClick={()=>choose(p.id)}>
      <div className="flex items-center gap-2"><ProjectDot color={p.color}/><span className="font-semibold break-words min-w-0 flex-1">{p.title}</span></div>
      {p.desc&&<p className="text-xs text-mute line-clamp-2">{p.desc}</p>}{p.deadline&&<p className="flex items-center gap-1 text-xs text-mute"><CalendarDays size={13}/>{brDate(p.deadline)}</p>}
      <Progress p={projectProgress(p,tasks,today)}/>
    </button>)}</div>
    {!projects.length&&form!=='new'&&<div className={box+' p-6 text-center text-sm text-mute'}><FolderKanban size={30} className="mx-auto mb-2 text-amb"/>{tr('Crie um projeto para organizar tarefas e objetivos.')}</div>}
  </section>;
  const own=tasks.filter(t=>t.projectId===current.id);
  return <section className="space-y-4">
    <button type="button" onClick={()=>choose('')} className="flex items-center gap-1 text-sm text-mute"><ChevronLeft size={16}/>{tr('Todos os projetos')}</button>
    {form==='edit'?<ProjectForm key={current.id} value={current} onSave={save} onCancel={()=>setForm(null)}/>:<div className={box+' p-4 space-y-4'}>
      <div className="flex items-start gap-2"><ProjectDot color={current.color}/><h2 className="font-display font-bold text-xl flex-1 min-w-0 break-words">{current.title}</h2><button type="button" aria-label={tr('Editar projeto')} className="p-1.5 text-mute hover:text-fg" onClick={()=>setForm('edit')}><Pencil size={17}/></button><Del name={current.title} onClick={()=>{if(confirm(tr('Excluir projeto? As tarefas serão mantidas sem projeto.'))){onDelete(current.id);choose('');}}}/></div>
      {current.desc&&<p className="text-sm text-mute whitespace-pre-wrap break-words">{current.desc}</p>}{current.deadline&&<p className="flex items-center gap-2 text-sm text-mute"><CalendarDays size={16}/>{tr('Prazo')}: {brDate(current.deadline)}</p>}
      <Progress p={projectProgress(current,tasks,today)}/>
    </div>}
    <div className="flex justify-between items-center gap-2"><h3 className="font-semibold flex items-center gap-2"><Target size={17} className="text-amb"/>{tr('Objetivos')}</h3><button type="button" className={secondary+' flex items-center gap-1'} onClick={()=>setGoalForm('new')}><Plus size={15}/>{tr('Novo objetivo')}</button></div>
    {goalForm==='new'&&<GoalForm onSave={g=>{onGoal(current.id,g);setGoalForm(null);}} onCancel={()=>setGoalForm(null)}/>}
    {current.goals.map(g=><div key={g.id} className={box+' p-3 space-y-3'}>
      {goalForm===g.id?<GoalForm initial={g} onSave={next=>{onGoal(current.id,next);setGoalForm(null);}} onCancel={()=>setGoalForm(null)}/>:<div className="flex items-center gap-2">
        <button type="button" role="checkbox" aria-checked={g.done} aria-label={g.title} onClick={()=>onGoal(current.id,{...g,done:!g.done})} className={'shrink-0 w-6 h-6 rounded-md border grid place-items-center '+(g.done?'bg-amb border-amb text-[#111113]':'border-mute')}>{g.done&&<Check size={15}/>}</button>
        <div className="flex-1 min-w-0"><div className={'font-semibold text-sm break-words '+(g.done?'line-through text-mute':'')}>{g.title}</div>{g.deadline&&<div className="text-xs text-mute">{brDate(g.deadline)}</div>}</div>
        <button type="button" aria-label={tr('Editar objetivo')} onClick={()=>setGoalForm(g.id)} className="p-1.5 text-mute"><Pencil size={15}/></button><Del name={g.title} onClick={()=>{if(confirm(tr('Excluir objetivo? As tarefas serão mantidas no projeto.')))onRemoveGoal(current.id,g.id);}}/>
      </div>}
      {renderTasks(own.filter(t=>t.goalId===g.id))}
      <button type="button" onClick={()=>onAddTask(current.id,g.id)} className="text-xs text-amb flex items-center gap-1"><Plus size={14}/>{tr('Adicionar tarefa ao objetivo')}</button>
    </div>)}
    <div className="flex items-center justify-between gap-2"><h3 className="font-semibold flex items-center gap-2"><ListChecks size={17} className="text-amb"/>{tr('Tarefas sem objetivo')}</h3><button className={secondary+' flex items-center gap-1'} type="button" onClick={()=>onAddTask(current.id,'')}><Plus size={15}/>{tr('Adicionar tarefa')}</button></div>
    {renderTasks(own.filter(t=>!current.goals.some(g=>g.id===t.goalId)))}
  </section>;
}

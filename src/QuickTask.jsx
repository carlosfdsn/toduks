import { useState } from 'react';
import { Zap, Plus, ChevronDown } from 'lucide-react';
import { t as tr } from './i18n.js';
import { parseQuickTask } from './productivity.js';
import { box, input, primary, dateWithTime, PriorityDot } from './ui.jsx';
export default function QuickTask({today,priority,defaultDate,projectName,onAdd}) {
  const [show,setShow]=useState(false),[raw,setRaw]=useState('');
  const parsed=parseQuickTask(raw,today);
  if(!parsed.deadline&&defaultDate)parsed.deadline=defaultDate;
  if(parsed.deadline&&parsed.deadline<today)parsed.invalid=true;
  return <div className={box+' overflow-hidden'}>
    <button type="button" aria-expanded={show} onClick={()=>setShow(v=>!v)} className="w-full flex items-center gap-2 text-sm font-semibold p-3"><Zap className="text-amb" size={17}/>{tr('Tarefa rápida')}<ChevronDown size={16} className={'ml-auto text-mute transition-transform '+(show?'rotate-180':'')}/></button>
    {show&&<form className="p-3 pt-0 space-y-2" onSubmit={e=>{e.preventDefault();if(parsed.title&&!parsed.invalid){onAdd(parsed);setRaw('');}}}>
      {projectName&&<p className="text-xs text-mute">{tr("Projeto")}: {projectName}</p>}
      <div className={box+' p-1.5 flex gap-2 items-center'}><input value={raw} maxLength={400} onChange={e=>setRaw(e.target.value)} className={input+' flex-1 pl-2'} aria-label={tr('Texto da tarefa rápida')} placeholder={tr('Estudar amanhã às 15h !alta')}/><button type="submit" aria-label={tr('Criar tarefa rápida')} disabled={!parsed.title||parsed.invalid} className={primary+' p-2'}><Plus size={18}/></button></div>
      {parsed.invalid?<p className="text-xs text-red-500">{tr('Data ou horário inválido. Corrija antes de criar.')}</p>:raw.trim()?<div className="text-xs text-mute flex flex-wrap items-center gap-2"><PriorityDot priority={parsed.priority??priority}/><span className="font-semibold text-fg">{parsed.title}</span><span>{parsed.deadline?dateWithTime(parsed.deadline,parsed.deadlineTime):tr('Sem data')}</span></div>:<p className="text-xs text-mute">{tr('Use hoje, amanhã, dias da semana, datas, horários e !alta, !média ou !baixa.')}</p>}
    </form>}
  </div>;
}

import { t as tr } from './i18n.js';
import { dateWithTime, PriorityDot } from './ui.jsx';
// The shared task input owns the draft. Only the inline preview is rendered in quick mode.
export default function QuickTask({parsed,raw,priority,projectName}) {
  return <div className="px-1 space-y-1.5 text-xs text-mute" aria-live="polite">
     {projectName&&<p>{tr('Projeto')}: {projectName}</p>}
     {parsed.invalid?<p role="alert" className="text-red-500">{tr('Data ou horário inválido. Corrija antes de criar.')}</p>:raw.trim()?<div className="flex flex-wrap items-center gap-2"><PriorityDot priority={parsed.priority??priority}/><span className="font-semibold text-fg break-words [overflow-wrap:anywhere]">{parsed.title}</span><span>{parsed.deadline?dateWithTime(parsed.deadline,parsed.deadlineTime):tr('Sem data')}</span></div>:<p>{tr('Use hoje, amanhã, dias da semana, datas, horários e !alta, !média ou !baixa.')}</p>}
  </div>;
}

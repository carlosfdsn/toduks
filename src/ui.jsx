import { validNewDate } from './schedule.js';
import { reminderMode, reminderUnit, reminderOffset, reminderConfigured } from './reminderRules.js';
import { t as tr, locale, translatedCategory } from './i18n.js';
import { motion } from 'framer-motion';
import { Trash2, Check, Flag, CalendarDays, Bell, X } from 'lucide-react';
import { dayKey, shift, PRIORITIES, PRIORITY_PERCENT } from './data.js';

export const box = 'bg-card border border-line rounded-xl';
export const input = 'min-w-0 bg-transparent focus-visible:!outline-none text-[15px] placeholder:text-mute';
export const field = 'bg-bg border border-line rounded-lg px-2 py-1 text-fg';
export const primary = 'rounded-lg bg-amb text-[#111113] font-medium disabled:opacity-30 disabled:cursor-not-allowed';
export const num = (n) => n.toLocaleString(locale());
// Moeda do app. O alt faz o leitor de tela falar "duks" depois do valor.
export const Duk = ({ className = 'w-4 h-4' }) => <img src="/duk.svg" alt="duks" title="duks" className={'inline-block shrink-0 align-[-0.15em] ' + className} />;
export const brDate = (k) => new Date(k + 'T12:00').toLocaleDateString(locale());
export const dateWithTime = (date, time) => brDate(date) + (time ? ' · ' + time : '');
export const Del = ({ onClick, name }) => <button type="button" onClick={onClick} aria-label={tr("Remover ") + name} className="p-1.5 rounded-md text-mute hover:text-fg"><Trash2 size={16} /></button>;
export const card = { layout: true, initial: { opacity: 0, y: -12, scale: .96 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, x: 60, transition: { duration: .2 } }, transition: { type: 'spring', stiffness: 400, damping: 30 } };

export function Chips({ cats, selected, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={tr("Categorias")}>
      {Object.entries(cats).map(([k, c]) => {
        const on = selected.includes(k);
        return (
          <motion.button type="button" key={k} whileTap={{ scale: .92 }} aria-pressed={on} onClick={() => onToggle(k)}
            className={'flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm ' + (on ? 'border-amb bg-amb text-[#111113] font-semibold' : 'border-line bg-card text-mute')}>
            {on && <Check size={14} />}{translatedCategory(k, c)} <span className="inline-flex items-center gap-1 font-mono text-xs">+{c.duks}<Duk className="w-3.5 h-3.5" /></span>
          </motion.button>
        );
      })}
    </div>
  );
}

export function Section({ icon: Icon, title, extra, children }) {
  return (
    <section className="space-y-2">
      <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-mute">
        {Icon && <Icon size={14} />}{title}
        {extra && <span className="ml-auto font-mono normal-case">{extra}</span>}
      </h4>
      {children}
    </section>
  );
}

const quick = 'px-2.5 py-1 rounded-full border border-line text-xs text-mute hover:text-fg hover:border-amb';

function DateField({ icon, title, value, min, onChange, time, onTime }) {
  const today = dayKey();
  const openPicker = (e) => { try { e.target.showPicker(); } catch {} };
  return (
    <Section icon={icon} title={title}>
      <input type="date" aria-label={title} min={min} value={value} onClick={openPicker} onChange={(e) => {if(!min||validNewDate(e.target.value,min))onChange(e.target.value);}}
        className={'w-full h-11 bg-bg border rounded-xl px-3 text-sm cursor-pointer focus:border-amb ' + (value ? 'border-amb text-fg' : 'border-line text-mute')} />
      {onTime && <TimeField title={title} value={time} onChange={onTime} disabled={!value} />}
      <div className="flex gap-1.5 flex-wrap">
        <button type="button" onClick={() => onChange(today)} className={quick}>{tr("Hoje")}</button>
        <button type="button" onClick={() => onChange(shift(today, 1))} className={quick}>{tr("Amanhã")}</button>
        {value && <button type="button" onClick={() => onChange('')} aria-label={tr("Limpar: ") + title} className={quick + ' ml-auto flex items-center gap-1'}><X size={12} />{tr("Limpar")}</button>}
      </div>
    </Section>
  );
}

function TimeField({ title, value, onChange, disabled = false }) {
  return <div className="flex items-center gap-2">
    <input type="time" step="60" value={value || ''} disabled={disabled} aria-label={tr("Horário") + ': ' + title}
      onChange={(e) => onChange(e.target.value)} className="min-w-0 flex-1 w-full h-10 bg-bg border border-line rounded-xl px-3 text-sm disabled:opacity-40" />
    {value && !disabled && <button type="button" onClick={() => onChange('')} aria-label={tr("Limpar horário") + ': ' + title} className={quick}><X size={14} /></button>}
  </div>;
}

const DOTS = ['bg-mute', 'bg-amb', 'bg-red-500'];

export function PriorityDot({ priority }) {
  const label = tr("Prioridade") + ': ' + tr(PRIORITIES[priority]);
  return <span role="img" aria-label={label} title={label} className={'inline-block w-1.5 h-1.5 rounded-full shrink-0 ' + DOTS[priority]} />;
}

export function reminderLabel(task) {
  if (!reminderConfigured(task)) return tr("Lembrete incompleto");
  if (reminderMode(task) === 'custom') return dateWithTime(task.remind, task.remindTime || '08:00');
  const n = reminderOffset(task);
  if (!n) return tr("No horário da tarefa");
  return n + ' ' + tr(reminderUnit(task) === 'hours' ? (n === 1 ? "hora antes" : "horas antes") : (n === 1 ? "minuto antes" : "minutos antes"));
}

export function ReminderNotice({ notifications: n }) {
  if (!n || n.status === 'loading') return null;
  if (n.status === 'granted' && !n.failed && !n.limited && (!n.native || n.exact === 'granted')) return null;
  return <div className="rounded-xl border border-line bg-bg p-3 text-xs space-y-2">
    {n.status === 'unsupported' ? <p>{tr("Notificações indisponíveis neste navegador. Use HTTPS ou o app Android.")}</p>
      : n.status === 'denied' ? <p>{tr("Notificações bloqueadas. Ative-as nas configurações do dispositivo ou navegador.")}</p>
      : n.status !== 'granted' ? <><p>{tr("Permita notificações para receber os lembretes neste dispositivo.")}</p><button type="button" className={primary+' px-3 py-2'} onClick={n.enable}>{tr("Ativar notificações")}</button></> : null}
    {n.native && n.status === 'granted' && n.exact !== 'granted' && <><p>{tr("Permita alarmes exatos para lembretes mais pontuais no Android.")}</p><button type="button" className={quick} onClick={n.enableExact}>{tr("Permitir alarmes exatos")}</button></>}
    {n.failed && <p className="text-amb">{tr("Não foi possível configurar as notificações. Tentaremos novamente.")}</p>}
    {n.limited && <p>{tr("Limite de lembretes locais atingido. Abra o aplicativo regularmente para atualizar os próximos.")}</p>}
  </div>;
}

function ReminderField({ task, onChange, notifications }) {
  const mode = reminderMode(task), unit = reminderUnit(task);
  const max = unit === 'hours' ? 168 : 10080;
  return <Section icon={Bell} title={tr("Lembrete")}>
    <select aria-label={tr("Tipo de lembrete")} className={textField} value={mode} onChange={e=>onChange({reminderMode:e.target.value})}>
      <option value="none">{tr("Sem lembrete")}</option><option value="custom">{tr("Data e hora personalizadas")}</option><option value="before">{tr("Antes da tarefa")}</option>
    </select>
    {mode === 'custom' && <><DateField title={tr("Data do lembrete")} value={task.remind || ''} min={dayKey()} onChange={remind=>onChange({remind,...(!remind&&{remindTime:''})})} time={task.remindTime} onTime={remindTime=>onChange({remindTime})}/><p className="text-xs text-mute">{tr("Sem horário, o lembrete será às 08:00.")}</p></>}
    {mode === 'before' && <div className="space-y-2">
      <div className="flex gap-2"><input type="number" min="0" max={max} step="1" aria-label={tr("Antecedência")} value={reminderOffset(task)} onChange={e=>onChange({reminderOffset:Math.min(max,Math.max(0,Math.trunc(Number(e.target.value)||0)))})} className={textField+' !w-24'}/>
        <select aria-label={tr("Unidade de antecedência")} className={textField+' min-w-0 flex-1'} value={unit} onChange={e=>onChange({reminderUnit:e.target.value,reminderOffset:Math.min(reminderOffset(task),e.target.value==='hours'?168:10080)})}><option value="minutes">{tr("Minutos")}</option><option value="hours">{tr("Horas")}</option></select></div>
      {!reminderConfigured(task) && <p className="text-xs text-amb">{tr("Defina o prazo com horário ou o horário da tarefa recorrente.")}</p>}
    </div>}
    {mode !== 'none' && <ReminderNotice notifications={notifications}/>}
  </Section>;
}

export function Planning({ priority, deadline, deadlineTime, reminder, notifications, showDeadline, repeatStart, onRepeatStart, onPriority, onDeadline, onDeadlineTime, onReminder }) {
  return (
    <div className="space-y-4">
      <Section icon={Flag} title={tr("Prioridade")}>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl border border-line bg-bg" role="radiogroup" aria-label={tr("Prioridade")}>
          {PRIORITIES.map((name, i) => (
            <button type="button" role="radio" aria-checked={priority === i} key={name} onClick={() => onPriority(i)}
              className={'flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg text-sm ' + (priority === i ? 'bg-card border border-line font-semibold shadow-sm' : 'text-mute hover:text-fg')}>
              <span className="flex items-center gap-1.5"><span aria-hidden="true" className={'w-2 h-2 rounded-full ' + DOTS[i]} />{tr(name)}</span>
              <span className="text-[11px] font-normal text-mute">{PRIORITY_PERCENT[i] === 100 ? tr("Normal") : (PRIORITY_PERCENT[i] > 100 ? '+' : '') + (PRIORITY_PERCENT[i] - 100) + '%'}</span>
            </button>
          ))}
        </div>
      </Section>
      <div className="grid gap-4 sm:grid-cols-2">
        {showDeadline ? <DateField icon={CalendarDays} title={tr("Vencimento")} min={dayKey()} value={deadline} onChange={onDeadline} time={deadlineTime} onTime={onDeadlineTime} />
          : onDeadlineTime && <div className="space-y-3">{onRepeatStart&&<DateField icon={CalendarDays} title={tr("Início da repetição")} min={dayKey()} value={repeatStart||dayKey()} onChange={v=>onRepeatStart(v||dayKey())}/>}<Section icon={CalendarDays} title={tr("Horário da tarefa")}><TimeField title={tr("Horário da tarefa")} value={deadlineTime} onChange={onDeadlineTime} /></Section></div>}
        {onReminder && <ReminderField task={reminder} onChange={onReminder} notifications={notifications}/>}
      </div>
    </div>
  );
}

export const textField = 'w-full h-11 bg-bg border border-line rounded-xl px-3 text-sm text-fg focus:border-amb';
export const secondary = 'rounded-lg border border-line px-4 py-2 text-sm hover:border-amb disabled:opacity-40';
export const danger = 'rounded-lg border border-red-500 text-red-500 px-4 py-2 text-sm font-medium hover:bg-red-500 hover:text-white disabled:opacity-40 disabled:pointer-events-none';

export function Panel({ title, description, children }) {
  return (
    <div className={box + ' p-4 space-y-3'}>
      <div>
        <h3 className="font-display font-bold">{title}</h3>
        {description && <p className="text-sm text-mute">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export function Toggle({ label, description, checked, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className="w-full flex items-center gap-3 text-left py-1">
      <span className="flex-1">
        <span className="block text-sm font-medium">{label}</span>
        {description && <span className="block text-xs text-mute">{description}</span>}
      </span>
      <span className={'w-11 h-6 shrink-0 rounded-full p-0.5 transition-colors ' + (checked ? 'bg-amb' : 'bg-line')}>
        <span className={'block w-5 h-5 rounded-full bg-white shadow transition-transform ' + (checked ? 'translate-x-5' : '')} />
      </span>
    </button>
  );
}

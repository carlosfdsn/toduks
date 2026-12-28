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
      <input type="date" aria-label={title} min={min} value={value} onClick={openPicker} onChange={(e) => onChange(e.target.value)}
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

export function Planning({ priority, deadline, deadlineTime, remind, remindTime, showDeadline, onPriority, onDeadline, onDeadlineTime, onRemind, onRemindTime }) {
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
        {showDeadline ? <DateField icon={CalendarDays} title={tr("Vencimento")} value={deadline} onChange={onDeadline} time={deadlineTime} onTime={onDeadlineTime} />
          : onDeadlineTime && <Section icon={CalendarDays} title={tr("Horário da tarefa")}><TimeField title={tr("Horário da tarefa")} value={deadlineTime} onChange={onDeadlineTime} /></Section>}
        {onRemind && <DateField icon={Bell} title={tr("Lembrete por e-mail")} value={remind} min={dayKey()} onChange={onRemind} time={remindTime} onTime={onRemindTime} />}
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

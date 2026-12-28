import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';
import { RepeatPicker, repeatLabel } from './Streak.jsx';
import { isSubDone, uid, PRIORITIES } from './data.js';
import { box, field, num, brDate, card, Del, Chips, Planning, primary } from './ui.jsx';

export default function Task({ t, cats, today, value, offline, open, onOpen, onToggle, onRemove, onPatch, onCats, onRepeat }) {
  const [sub, setSub] = useState('');
  const subs = t.subs;
  const finished = subs.filter((s) => isSubDone(t, s, today)).length;
  const late = !t.repeat.length && !t.done && t.deadline && t.deadline < today;
  const addSub = (e) => {
    e.preventDefault();
    if (!sub.trim()) return;
    onPatch({ subs: [...subs, { id: uid(), title: sub.trim(), doneOn: null }] });
    setSub('');
  };
  const rename = (e) => {
    const title = e.target.value.trim();
    if (title) onPatch({ title });
    else e.target.value = t.title;
  };

  return (
    <motion.li {...card} className={box + ' flex items-center gap-3 px-4 py-3'}>
      <button role="checkbox" aria-checked={t.done} aria-label={t.title} onClick={onToggle} disabled={!t.due} className={'disabled:opacity-30 disabled:cursor-not-allowed w-6 h-6 shrink-0 rounded-md border grid place-items-center ' + (t.done ? 'bg-amb border-amb text-[#111113]' : 'border-mute')}>
        {t.done && <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}><Check size={16} /></motion.span>}
      </button>
      <div className="flex-1 min-w-0">
        <p className={'break-words ' + (t.done ? 'line-through text-mute' : '')}>{t.title}</p>
        <button onClick={onOpen} aria-expanded={open} aria-label={'Detalhes de ' + t.title} className="text-xs text-left text-mute underline decoration-dotted underline-offset-4 hover:text-fg">
          {t.cats.map((k) => cats[k]?.label).join(', ')}{t.repeat.length > 0 && ' | ' + repeatLabel(t.repeat)}{' | ' + PRIORITIES[t.priority]}{subs.length > 0 && ` | ${finished}/${subs.length}`}{' | Detalhes'}
        </button>
        {!t.repeat.length && t.deadline && <p className={'text-xs mt-1 ' + (late ? 'text-amb font-semibold' : 'text-mute')}>{late ? 'Atrasada: ' : 'Vence em '}{brDate(t.deadline)}</p>}
        {t.desc && <p className="text-sm text-mute whitespace-pre-wrap break-words mt-1">{t.desc}</p>}
        {t.remind && <p className="text-xs text-amb mt-1">Lembrete {t.repeat.length ? 'a partir de' : 'em'} {brDate(t.remind)}{offline && ' (servidor de e-mail desligado)'}</p>}
        {open && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden">
          <div className="pt-2 space-y-2">
            <input key={t.title} defaultValue={t.title} onBlur={rename} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} maxLength={300} aria-label="Título" className={field + ' w-full text-sm'} />
            <textarea value={t.desc} onChange={(e) => onPatch({ desc: e.target.value })} maxLength={2000} rows={3} placeholder="Descrição" aria-label="Descrição" className="w-full bg-bg border border-line rounded-lg p-2 text-sm" />
            <ul className="space-y-1">
              {subs.map((s) => {
                const done = isSubDone(t, s, today);
                return (
                  <li key={s.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={done} aria-label={s.title} onChange={() => onPatch({ subs: subs.map((x) => (x.id === s.id ? { ...x, doneOn: done ? null : today } : x)) })} className="accent-amb" />
                    <span className={'flex-1 break-words ' + (done ? 'line-through text-mute' : '')}>{s.title}</span>
                    <Del name={s.title} onClick={() => onPatch({ subs: subs.filter((x) => x.id !== s.id) })} />
                  </li>
                );
              })}
            </ul>
            <form onSubmit={addSub} className="flex gap-2">
              <input value={sub} onChange={(e) => setSub(e.target.value)} maxLength={300} placeholder="Nova subtarefa" aria-label="Nova subtarefa" className={field + ' flex-1 min-w-0 text-sm'} />
              <button disabled={!sub.trim()} aria-label="Adicionar subtarefa" className={primary + ' p-1.5'}><Plus size={16} /></button>
            </form>
            <Planning priority={t.priority} deadline={t.deadline} showDeadline={!t.repeat.length} onPriority={(priority) => onPatch({ priority })} onDeadline={(deadline) => onPatch({ deadline })} />
            <label className="flex flex-wrap items-center gap-2 text-xs text-mute">Lembrar por e-mail em
              <input type="date" min={today} value={t.remind} onChange={(e) => onPatch({ remind: e.target.value })} className={field} />
            </label>
            <Chips cats={cats} selected={t.cats} onToggle={onCats} />
            <RepeatPicker value={t.repeat} onChange={onRepeat} />
          </div>
        </motion.div>}
      </div>
      <span className={'font-mono text-sm ' + (t.done ? 'text-mute' : 'text-amb')}>+{num(value)}</span>
      <Del name={t.title} onClick={onRemove} />
    </motion.li>
  );
}

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Pencil, X } from 'lucide-react';
import { RepeatPicker, repeatLabel } from './Streak.jsx';
import { isSubDone, uid, PRIORITIES } from './data.js';
import { box, field, num, brDate, card, Del, Chips, Planning, primary } from './ui.jsx';

const iconButton = 'p-2 rounded-lg text-mute hover:text-fg hover:bg-line shrink-0';

function TaskModal({ t, cats, today, offline, onClose, onPatch, onCats, onRepeat }) {
  const ref = useRef(null);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(t.title);
  const [sub, setSub] = useState('');
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  const subs = t.subs;
  const finished = subs.filter((s) => isSubDone(t, s, today)).length;
  const late = !t.repeat.length && !t.done && t.deadline && t.deadline < today;
  const toggleEditing = () => { setTitle(t.title); setEditing(!editing); };
  const rename = (value) => {
    setTitle(value);
    if (value.trim()) onPatch({ title: value.trim() });
  };
  const addSub = (e) => {
    e.preventDefault();
    if (!sub.trim()) return;
    onPatch({ subs: [...subs, { id: uid(), title: sub.trim(), doneOn: null }] });
    setSub('');
  };
  const tags = [
    ...t.cats.map((k) => cats[k]?.label),
    'Prioridade ' + PRIORITIES[t.priority].toLowerCase(),
    t.repeat.length > 0 && repeatLabel(t.repeat),
    !t.repeat.length && t.deadline && (late ? 'Atrasada: ' : 'Vence em ') + brDate(t.deadline),
    t.remind && `Lembrete ${t.repeat.length ? 'a partir de' : 'em'} ${brDate(t.remind)}`,
  ].filter(Boolean);

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()} aria-label={t.title}
      className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-line bg-card text-fg p-0 backdrop:bg-black/60">
      <div className="p-5 space-y-4">
        <div className="flex items-start gap-2">
          {editing
            ? <input value={title} onChange={(e) => rename(e.target.value)} maxLength={300} aria-label="Título" autoFocus className={field + ' flex-1 min-w-0 font-display text-xl font-bold'} />
            : <h3 className="flex-1 min-w-0 font-display text-xl font-bold break-words">{t.title}</h3>}
          <button type="button" onClick={toggleEditing} aria-label={editing ? 'Concluir edição' : 'Editar'} aria-pressed={editing} className={iconButton}>
            {editing ? <Check size={18} /> : <Pencil size={18} />}
          </button>
          <button type="button" onClick={() => ref.current.close()} aria-label="Fechar" className={iconButton}><X size={18} /></button>
        </div>

        {!editing && <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => <span key={tag} className={'text-xs rounded-full border border-line px-2.5 py-1 ' + (tag.startsWith('Atrasada') ? 'text-amb font-semibold' : 'text-mute')}>{tag}</span>)}
        </div>}
        {!editing && t.remind && offline && <p className="text-xs text-amb">Servidor de e-mail desligado</p>}

        {editing
          ? <textarea value={t.desc} onChange={(e) => onPatch({ desc: e.target.value })} maxLength={2000} rows={6} placeholder="Descrição" aria-label="Descrição" className="w-full bg-bg border border-line rounded-lg p-3 text-sm" />
          : <p className={'whitespace-pre-wrap break-words text-sm ' + (t.desc ? '' : 'text-mute')}>{t.desc || 'Sem descrição.'}</p>}

        {(editing || subs.length > 0) && <div className="space-y-2">
          <p className="text-sm font-semibold">Subtarefas {subs.length > 0 && <span className="font-mono text-mute">{finished}/{subs.length}</span>}</p>
          <ul className="space-y-1">
            {subs.map((s) => {
              const done = isSubDone(t, s, today);
              return (
                <li key={s.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={done} aria-label={s.title} onChange={() => onPatch({ subs: subs.map((x) => (x.id === s.id ? { ...x, doneOn: done ? null : today } : x)) })} className="accent-amb" />
                  <span className={'flex-1 break-words ' + (done ? 'line-through text-mute' : '')}>{s.title}</span>
                  {editing && <Del name={s.title} onClick={() => onPatch({ subs: subs.filter((x) => x.id !== s.id) })} />}
                </li>
              );
            })}
          </ul>
          {editing && <form onSubmit={addSub} className="flex gap-2">
            <input value={sub} onChange={(e) => setSub(e.target.value)} maxLength={300} placeholder="Nova subtarefa" aria-label="Nova subtarefa" className={field + ' flex-1 min-w-0 text-sm'} />
            <button disabled={!sub.trim()} aria-label="Adicionar subtarefa" className={primary + ' p-1.5'}><Plus size={16} /></button>
          </form>}
        </div>}

        {editing && <div className="space-y-3 border-t border-line pt-4">
          <Planning priority={t.priority} deadline={t.deadline} showDeadline={!t.repeat.length} onPriority={(priority) => onPatch({ priority })} onDeadline={(deadline) => onPatch({ deadline })} />
          <label className="flex flex-wrap items-center gap-2 text-xs text-mute">Lembrar por e-mail em
            <input type="date" min={today} value={t.remind} onChange={(e) => onPatch({ remind: e.target.value })} className={field} />
          </label>
          <Chips cats={cats} selected={t.cats} onToggle={onCats} />
          <RepeatPicker value={t.repeat} onChange={onRepeat} />
        </div>}
      </div>
    </dialog>
  );
}

export default function Task({ t, value, open, onOpen, onClose, onToggle, onRemove, ...modal }) {
  return (
    <motion.li {...card} className={box + ' flex items-center gap-3 px-4 py-3'}>
      <button role="checkbox" aria-checked={t.done} aria-label={t.title} onClick={onToggle} disabled={!t.due} className={'disabled:opacity-30 disabled:cursor-not-allowed w-6 h-6 shrink-0 rounded-md border grid place-items-center ' + (t.done ? 'bg-amb border-amb text-[#111113]' : 'border-mute')}>
        {t.done && <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}><Check size={16} /></motion.span>}
      </button>
      <button type="button" onClick={onOpen} aria-haspopup="dialog" className={'flex-1 min-w-0 self-stretch text-left break-words ' + (t.done ? 'line-through text-mute' : '')}>{t.title}</button>
      <span className={'font-mono text-sm ' + (t.done ? 'text-mute' : 'text-amb')}>+{num(value)}</span>
      <Del name={t.title} onClick={onRemove} />
      {open && <TaskModal t={t} onClose={onClose} {...modal} />}
    </motion.li>
  );
}

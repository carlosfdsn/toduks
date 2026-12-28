import { t as tr, translatedCategory } from './i18n.js';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Pencil, X, AlignLeft, ListChecks, Tag, Repeat, Flag, CalendarDays, Bell } from 'lucide-react';
import { RepeatPicker, repeatLabel } from './Streak.jsx';
import { isSubDone, uid, PRIORITIES } from './data.js';
import { box, field, num, Duk, brDate, card, Del, Chips, Planning, Section, primary } from './ui.jsx';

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
  const info = [
    { icon: Tag, label: tr("Categoria"), value: t.cats.map((k) => cats[k] ? translatedCategory(k, cats[k]) : '').join(', ') },
    { icon: Flag, label: tr("Prioridade"), value: tr(PRIORITIES[t.priority]) },
    t.repeat.length > 0 && { icon: Repeat, label: tr("Repete"), value: repeatLabel(t.repeat) },
    !t.repeat.length && t.deadline && { icon: CalendarDays, label: late ? tr("Atrasada") : tr("Vence em"), value: brDate(t.deadline), alert: late },
    t.remind && { icon: Bell, label: t.repeat.length ? tr("Lembrete a partir de") : tr("Lembrete em"), value: brDate(t.remind) },
  ].filter(Boolean);

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()} aria-label={t.title}
      className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-line bg-card text-fg p-0 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <header className="sticky top-0 z-10 flex items-center gap-2 px-5 py-4 border-b border-line bg-card">
        {editing
          ? <input value={title} onChange={(e) => rename(e.target.value)} maxLength={300} aria-label={tr("Título")} autoFocus className={field + ' flex-1 min-w-0 font-display text-xl font-bold'} />
          : <h3 className="flex-1 min-w-0 font-display text-xl font-bold break-words">{t.title}</h3>}
        <button type="button" onClick={toggleEditing} aria-label={editing ? tr("Concluir edição") : tr("Editar")} aria-pressed={editing} className={iconButton + (editing ? ' !bg-amb !text-[#111113]' : '')}>
          {editing ? <Check size={18} /> : <Pencil size={18} />}
        </button>
        <button type="button" onClick={() => ref.current.close()} aria-label={tr("Fechar")} className={iconButton}><X size={18} /></button>
      </header>

      <div className="p-5 space-y-5">
        {!editing && <dl className="grid grid-cols-2 gap-2">
          {info.map(({ icon: Icon, label, value, alert }) => (
            <div key={label} className="rounded-xl border border-line bg-bg p-3">
              <dt className={'flex items-center gap-1.5 text-xs ' + (alert ? 'text-amb font-semibold' : 'text-mute')}><Icon size={13} />{label}</dt>
              <dd className="mt-1 text-sm font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>}
        {!editing && t.remind && offline && <p className="text-xs text-amb">{tr("Servidor de e-mail desligado")}</p>}

        <Section icon={AlignLeft} title={tr("Descrição")}>
          {editing
            ? <textarea value={t.desc} onChange={(e) => onPatch({ desc: e.target.value })} maxLength={2000} rows={4} placeholder={tr("Escreva os detalhes da tarefa")} aria-label={tr("Descrição")} className="w-full bg-bg border border-line rounded-xl p-3 text-sm focus:border-amb" />
            : <p className={'whitespace-pre-wrap break-words text-sm ' + (t.desc ? '' : 'text-mute')}>{t.desc || tr("Sem descrição.")}</p>}
        </Section>

        {(editing || subs.length > 0) && <Section icon={ListChecks} title={tr("Subtarefas")} extra={subs.length > 0 && `${finished}/${subs.length}`}>
          {subs.length > 0 && <div className="h-1.5 rounded-full bg-line overflow-hidden"><div className="h-full bg-amb transition-all" style={{ width: (finished / subs.length) * 100 + '%' }} /></div>}
          <ul className="space-y-1">
            {subs.map((s) => {
              const done = isSubDone(t, s, today);
              return (
                <li key={s.id} className="flex items-center gap-3 rounded-lg border border-line bg-bg px-3 py-1.5 text-sm">
                  <input type="checkbox" checked={done} aria-label={s.title} onChange={() => onPatch({ subs: subs.map((x) => (x.id === s.id ? { ...x, doneOn: done ? null : today } : x)) })} className="accent-amb w-4 h-4" />
                  <span className={'flex-1 break-words py-1 ' + (done ? 'line-through text-mute' : '')}>{s.title}</span>
                  {editing && <Del name={s.title} onClick={() => onPatch({ subs: subs.filter((x) => x.id !== s.id) })} />}
                </li>
              );
            })}
          </ul>
          {editing && <form onSubmit={addSub} className="flex gap-2">
            <input value={sub} onChange={(e) => setSub(e.target.value)} maxLength={300} placeholder={tr("Nova subtarefa")} aria-label={tr("Nova subtarefa")} className="flex-1 min-w-0 h-10 bg-bg border border-line rounded-xl px-3 text-sm focus:border-amb" />
            <button disabled={!sub.trim()} aria-label={tr("Adicionar subtarefa")} className={primary + ' w-10 grid place-items-center'}><Plus size={16} /></button>
          </form>}
        </Section>}

        {editing && <div className="space-y-5 border-t border-line pt-5">
          <Planning priority={t.priority} deadline={t.deadline} remind={t.remind} showDeadline={!t.repeat.length}
            onPriority={(priority) => onPatch({ priority })} onDeadline={(deadline) => onPatch({ deadline })} onRemind={(remind) => onPatch({ remind })} />
          <Section icon={Tag} title={tr("Categorias")}><Chips cats={cats} selected={t.cats} onToggle={onCats} /></Section>
          <Section icon={Repeat} title={tr("Repetir")}><RepeatPicker value={t.repeat} onChange={onRepeat} /></Section>
        </div>}
      </div>
    </dialog>
  );
}

export default function Task({ t, value, today, open, onOpen, onClose, onToggle, onRemove, ...modal }) {
  const repeating = t.repeat?.length > 0;
  const late = !repeating && !t.done && t.deadline && t.deadline < today;
  return (
    <motion.li {...card} className={box + ' flex items-center gap-3 px-4 py-3'}>
      <button role="checkbox" aria-checked={t.done} aria-label={t.title} onClick={onToggle} disabled={!t.due} className={'disabled:opacity-30 disabled:cursor-not-allowed w-6 h-6 shrink-0 rounded-md border grid place-items-center ' + (t.done ? 'bg-amb border-amb text-[#111113]' : 'border-mute')}>
        {t.done && <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}><Check size={16} /></motion.span>}
      </button>
      <button type="button" onClick={onOpen} aria-haspopup="dialog" className="flex-1 min-w-0 self-stretch text-left">
        <span className={'block break-words ' + (t.done ? 'line-through text-mute' : '')}>{t.title}</span>
        <span className={'flex items-center gap-1 mt-1 text-xs ' + (late ? 'text-amb' : 'text-mute')}>
          {repeating ? <Repeat size={13} className="shrink-0" /> : <CalendarDays size={13} className="shrink-0" />}
          <span>{repeating ? `${tr("Repete")}: ${repeatLabel(t.repeat)}` : t.deadline ? `${tr(late ? "Atrasada" : "Vence em")}: ${brDate(t.deadline)}` : tr("Sem data")}</span>
        </span>
      </button>
      <span className={'font-mono text-sm ' + (t.done ? 'text-mute' : 'text-amb')}>+{num(value)} <Duk /></span>
      <Del name={t.title} onClick={onRemove} />
      {open && <TaskModal t={t} today={today} onClose={onClose} {...modal} />}
    </motion.li>
  );
}

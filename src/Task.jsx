import { ProjectPicker, ProjectDot } from './Projects.jsx';
import { reminderMode } from './reminderRules.js';
import { t as tr, translatedCategory } from './i18n.js';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Pencil, X, AlignLeft, ListChecks, Tag, Repeat, Flag, CalendarDays, Bell, GripVertical, ArrowUp, ArrowDown } from 'lucide-react';
import { RepeatPicker, repeatLabel } from './Streak.jsx';
import { isSubDone, uid, PRIORITIES, isLate } from './data.js';
import { box, field, num, Duk, dateWithTime, card, Del, Chips, Planning, Section, primary, PriorityDot, reminderLabel, ReminderNotice } from './ui.jsx';

const iconButton = 'p-2 rounded-lg text-mute hover:text-fg hover:bg-line shrink-0';

function TaskModal({ t, value, cats, today, nowTime, notifications, projects=[], onClose, onPatch, onPriority, onCats, onRepeat, onSubAction, confirmDelete }) {
  const ref = useRef(null);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(t.title);
  const [sub, setSub] = useState('');
  const [subEdit, setSubEdit] = useState(null);
  const [subTitle, setSubTitle] = useState('');
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  const subs = t.subs;
  const finished = subs.filter((s) => isSubDone(t, s, today)).length;
  const late = isLate(t, today, nowTime);
  const toggleEditing = () => { setTitle(t.title); setEditing(!editing); };
  const rename = (value) => {
    setTitle(value);
    if (value.trim()) onPatch({ title: value.trim() });
  };
  const addSub = (e) => {
    e.preventDefault();
    if (!sub.trim()) return;
    onSubAction({ type: 'add', id: uid(), title: sub });
    setSub('');
  };
  const editSub = (s) => { setSubEdit(s.id); setSubTitle(s.title); };
  const cancelSub = () => { setSubEdit(null); setSubTitle(''); };
  const saveSub = (e) => {
    e.preventDefault();
    if (!subTitle.trim()) return;
    onSubAction({ type: 'rename', id: subEdit, title: subTitle });
    cancelSub();
  };
  const removeSub = (s) => {
    if (confirmDelete && !confirm(tr("Remover este item?"))) return;
    onSubAction({ type: 'remove', id: s.id });
    if (subEdit === s.id) cancelSub();
  };
  const project=projects.find(p=>p.id===t.projectId);
  const info = [
    project && {icon:Tag,label:tr("Projeto"),value:project.title+(project.goals.find(g=>g.id===t.goalId)?' · '+project.goals.find(g=>g.id===t.goalId).title:'')},
    { icon: Tag, label: tr("Categoria"), value: t.cats.map((k) => cats[k] ? translatedCategory(k, cats[k]) : '').join(', ') },
    { icon: Flag, label: tr("Prioridade"), value: tr(PRIORITIES[t.priority]) },
    t.repeat.length > 0 && { icon: Repeat, label: tr("Repete"), value: repeatLabel(t.repeat) + (t.deadlineTime ? ' · ' + t.deadlineTime : '') },
    t.repeat.length > 0 && t.repeatStart && { icon: CalendarDays, label: tr("Início da repetição"), value: dateWithTime(t.repeatStart, "") },
    !t.repeat.length && t.deadline && { icon: CalendarDays, label: late ? tr("Atrasada") : tr("Vence em"), value: dateWithTime(t.deadline, t.deadlineTime), alert: late },
    reminderMode(t) !== 'none' && { icon: Bell, label: tr("Lembrete"), value: reminderLabel(t) },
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
        {!editing && reminderMode(t) !== 'none' && <ReminderNotice notifications={notifications}/>}

        <Section icon={AlignLeft} title={tr("Descrição")}>
          {editing
            ? <textarea value={t.desc} onChange={(e) => onPatch({ desc: e.target.value })} maxLength={2000} rows={4} placeholder={tr("Escreva os detalhes da tarefa")} aria-label={tr("Descrição")} className="w-full bg-bg border border-line rounded-xl p-3 text-sm focus:border-amb" />
            : <p className={'whitespace-pre-wrap break-words text-sm ' + (t.desc ? '' : 'text-mute')}>{t.desc || tr("Sem descrição.")}</p>}
        </Section>

        <Section icon={ListChecks} title={tr("Subtarefas")} extra={subs.length > 0 && `${finished}/${subs.length}`}>
          {subs.length > 0 && <div className="h-1.5 rounded-full bg-line overflow-hidden"><div className="h-full bg-amb transition-all" style={{ width: (finished / subs.length) * 100 + '%' }} /></div>}
          <ul className="space-y-1">
            {subs.map((s) => {
              const done = isSubDone(t, s, today);
              return (
                <li key={s.id} className="flex items-center gap-3 rounded-lg border border-line bg-bg px-3 py-1.5 text-sm">
                  <input type="checkbox" disabled={t.repeat?.length>0&&!t.due} checked={done} aria-label={s.title} onChange={() => onSubAction({ type: 'toggle', id: s.id })} className="accent-amb w-4 h-4 shrink-0" />
                  {subEdit === s.id ? <form onSubmit={saveSub} className="flex flex-1 min-w-0 items-center gap-1">
                    <input autoFocus value={subTitle} onChange={(e) => setSubTitle(e.target.value)} maxLength={300}
                      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelSub(); } }}
                      aria-label={tr("Editar subtarefa")} className={field + ' flex-1 min-w-0'} />
                    <button type="submit" disabled={!subTitle.trim()} aria-label={tr("Salvar subtarefa")} className={iconButton + ' disabled:opacity-30'}><Check size={16} /></button>
                    <button type="button" onClick={cancelSub} aria-label={tr("Cancelar edição")} className={iconButton}><X size={16} /></button>
                  </form> : <>
                    <span className={'flex-1 min-w-0 break-words py-1 ' + (done ? 'line-through text-mute' : '')}>{s.title}</span>
                    <button type="button" onClick={() => editSub(s)} aria-label={tr("Editar subtarefa") + ': ' + s.title} className={iconButton}><Pencil size={15} /></button>
                    <Del name={s.title} onClick={() => removeSub(s)} />
                  </>}
                </li>
              );
            })}
          </ul>
          <form onSubmit={addSub} className="flex gap-2">
            <input value={sub} onChange={(e) => setSub(e.target.value)} maxLength={300} placeholder={tr("Nova subtarefa")} aria-label={tr("Nova subtarefa")} className="flex-1 min-w-0 h-10 bg-bg border border-line rounded-xl px-3 text-sm focus:border-amb" />
            <button disabled={!sub.trim()} aria-label={tr("Adicionar subtarefa")} className={primary + ' w-10 grid place-items-center'}><Plus size={16} /></button>
          </form>
        </Section>

        {editing && <div className="space-y-5 border-t border-line pt-5">
          <Planning priority={t.priority} deadline={t.deadline} deadlineTime={t.deadlineTime} reminder={t} notifications={notifications} showDeadline={!t.repeat.length} repeatStart={t.repeatStart} onRepeatStart={repeatStart=>onPatch({repeatStart})}
            onPriority={onPriority}
            onDeadline={(deadline) => onPatch({ deadline, ...(!deadline && { deadlineTime: '' }) })}
            onDeadlineTime={(deadlineTime) => onPatch({ deadlineTime })}
            onReminder={onPatch} />
          <ProjectPicker projects={projects} value={t} onChange={onPatch}/>
          <p className="text-sm text-mute">{tr("Vale")} <span className="font-mono text-amb">+{num(value)} <Duk /></span></p>
          <Section icon={Tag} title={tr("Categorias")}><Chips cats={cats} selected={t.cats} onToggle={onCats} /></Section>
          <Section icon={Repeat} title={tr("Repetir")}><RepeatPicker value={t.repeat} onChange={onRepeat} /></Section>
        </div>}
      </div>
    </dialog>
  );
}

export default function Task({ t, value, today, nowTime, open, onOpen, onClose, onToggle, onRemove, drag, ...modal }) {
  const [moveMenu, setMoveMenu] = useState(false);
  const project=modal.projects?.find(p=>p.id===t.projectId);
  const repeating = t.repeat?.length > 0;
  const late = isLate(t, today, nowTime);
  return (
    <motion.li {...card} data-task-id={t.id} data-task-group={drag.group} data-reorder-enabled={drag.enabled} onDragOver={drag.onOver} onDragLeave={drag.onLeave} onDrop={drag.onDrop}
      className={box + ' relative flex items-start gap-2 sm:gap-3 px-3 sm:px-4 py-3' + (drag.active ? ' !border-amb' : '')}>
      {drag.position && <span aria-hidden="true" className={'absolute inset-x-0 h-0.5 rounded-full bg-amb pointer-events-none ' + (drag.position === 'before' ? '-top-1' : '-bottom-1')} />}
      {drag.enabled && <div className="relative shrink-0">
        <button type="button" data-reorder-surface draggable={!window.matchMedia('(pointer: coarse)').matches} onPointerDown={e=>{e.currentTarget.draggable=e.pointerType!=='touch'}} onDragStart={drag.onStart} onDragEnd={drag.onEnd}
          onClick={() => setMoveMenu((v) => !v)} onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault();
              drag.move(e.key === 'ArrowUp' ? -1 : 1);
            } else if (e.key === 'Escape') setMoveMenu(false);
          }}
          aria-label={tr("Reordenar tarefa") + ': ' + t.title} aria-expanded={moveMenu} title={tr("Segure ou arraste para mover")}
          className="p-1 rounded text-mute hover:text-fg cursor-grab active:cursor-grabbing select-none"><GripVertical size={18} /></button>
        {moveMenu && <div className="absolute z-20 top-full left-0 flex gap-1 rounded-lg border border-line bg-card p-1 shadow-lg">
          <button type="button" disabled={!drag.canUp} className={iconButton + ' disabled:opacity-30'} aria-label={tr("Mover para cima")} onClick={() => { drag.move(-1); setMoveMenu(false); }}><ArrowUp size={16} /></button>
          <button type="button" disabled={!drag.canDown} className={iconButton + ' disabled:opacity-30'} aria-label={tr("Mover para baixo")} onClick={() => { drag.move(1); setMoveMenu(false); }}><ArrowDown size={16} /></button>
        </div>}
      </div>}
      <button role="checkbox" aria-checked={t.done} aria-label={t.title} onClick={onToggle} disabled={!t.due} className={'self-center disabled:opacity-30 disabled:cursor-not-allowed w-6 h-6 shrink-0 rounded-md border grid place-items-center ' + (t.done ? 'bg-amb border-amb text-[#111113]' : 'border-mute')}>
        {t.done && <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}><Check size={16} /></motion.span>}
      </button>
      <button type="button" data-reorder-surface onClick={onOpen} aria-haspopup="dialog" className="flex-1 min-w-0 self-stretch text-left select-none">
        <span className="flex items-center gap-2 min-w-0"><PriorityDot priority={t.priority} /><span className={'min-w-0 break-words ' + (t.done ? 'line-through text-mute' : '')}>{t.title}</span></span>
        {project&&<span className="flex items-center gap-1 mt-1 text-xs text-mute"><ProjectDot color={project.color}/>{project.title}</span>}
        {t.desc && <span className="block mt-1 text-xs leading-relaxed text-mute whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{t.desc}</span>}
        <span className={'flex items-center gap-1 mt-1 text-xs ' + (late ? 'text-amb' : 'text-mute')}>
          {repeating ? <Repeat size={13} className="shrink-0" /> : <CalendarDays size={13} className="shrink-0" />}
          <span>{repeating ? `${tr("Repete")}: ${repeatLabel(t.repeat)}${t.deadlineTime ? ' · ' + t.deadlineTime : ''}` : t.deadline ? `${tr(late ? "Atrasada" : "Vence em")}: ${dateWithTime(t.deadline, t.deadlineTime)}` : tr("Sem data")}</span>
        </span>
        {reminderMode(t) !== 'none' && <span className="flex items-center gap-1 mt-1 text-xs text-mute"><Bell size={13} className="shrink-0" />{reminderLabel(t)}</span>}
      </button>
      <span className={'mt-1 shrink-0 font-mono text-sm ' + (t.done ? 'text-mute' : 'text-amb')}>+{num(value)} <Duk /></span>
      <Del name={t.title} onClick={onRemove} />
      {open && <TaskModal t={t} value={value} today={today} nowTime={nowTime} onClose={onClose} {...modal} />}
    </motion.li>
  );
}

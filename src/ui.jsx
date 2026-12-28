import { motion } from 'framer-motion';
import { Trash2, Check } from 'lucide-react';

export const box = 'bg-card border border-line rounded-xl';
export const input = 'min-w-0 bg-transparent focus-visible:!outline-none text-[15px] placeholder:text-mute';
export const field = 'bg-bg border border-line rounded-lg px-2 py-1 text-fg';
export const primary = 'rounded-lg bg-amb text-[#111113] font-medium disabled:opacity-30 disabled:cursor-not-allowed';
export const num = (n) => n.toLocaleString('pt-BR');
export const brDate = (k) => k.split('-').reverse().join('/');
export const Del = ({ onClick, name }) => <button type="button" onClick={onClick} aria-label={'Remover ' + name} className="p-1.5 rounded-md text-mute hover:text-fg"><Trash2 size={16} /></button>;
export const card = { layout: true, initial: { opacity: 0, y: -12, scale: .96 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, x: 60, transition: { duration: .2 } }, transition: { type: 'spring', stiffness: 400, damping: 30 } };

export function Chips({ cats, selected, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Categorias">
      {Object.entries(cats).map(([k, c]) => {
        const on = selected.includes(k);
        return (
          <motion.button type="button" key={k} whileTap={{ scale: .92 }} aria-pressed={on} onClick={() => onToggle(k)}
            className={'flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm ' + (on ? 'border-amb bg-amb text-[#111113] font-semibold' : 'border-line bg-card text-mute')}>
            {on && <Check size={14} />}{c.label} <span className="font-mono text-xs">+{c.duks}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

export function Planning({ priority, deadline, showDeadline, onPriority, onDeadline }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-mute">
      <label className="flex items-center gap-2">Prioridade
        <select value={priority} onChange={(e) => onPriority(Number(e.target.value))} className={field}>
          {['Baixa', 'Média', 'Alta'].map((p, i) => <option key={p} value={i}>{p}</option>)}
        </select>
      </label>
      {showDeadline && <label className="flex items-center gap-2">Vence em
        <input type="date" value={deadline} onChange={(e) => onDeadline(e.target.value)} className={field} />
      </label>}
    </div>
  );
}

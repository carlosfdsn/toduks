// Datas no fuso local (toISOString usaria UTC e viraria o dia às 21h no Brasil)
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toDate = (key) => new Date(key + 'T12:00');
const shift = (key, n) => { const d = toDate(key); d.setDate(d.getDate() + n); return dayKey(d); };

export const isDone = (t, today) => (t.repeat?.length ? t.doneOn === today : t.done);
export const isDue = (t, today) => !t.repeat?.length || t.repeat.includes(toDate(today).getDay()) || t.doneOn === today;

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const repeatLabel = (r) => (r.length === 7 ? 'Todo dia' : r.map((d) => DAYS[d]).join(', '));

export function RepeatPicker({ value, onChange }) {
  const chip = (on) => 'px-2.5 py-1 rounded-full border text-xs ' + (on ? 'border-amb bg-amb text-[#111113] font-semibold' : 'border-line text-mute');
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Repetir">
      <span className="text-xs text-mute">Repetir:</span>
      <button type="button" aria-pressed={value.length === 7} onClick={() => onChange(value.length === 7 ? [] : [0, 1, 2, 3, 4, 5, 6])} className={chip(value.length === 7)}>Todo dia</button>
      {DAYS.map((name, i) => (
        <button type="button" key={name} aria-pressed={value.includes(i)} className={chip(value.includes(i))}
          onClick={() => onChange(value.includes(i) ? value.filter((d) => d !== i) : [...value, i].sort())}>{name}</button>
      ))}
    </div>
  );
}

function stats(log, today) {
  // hoje ainda sem tarefa não quebra a sequência
  let current = 0;
  for (let k = log[today] ? today : shift(today, -1); log[k]; k = shift(k, -1)) current++;
  let best = 0, run = 0, prev;
  for (const k of Object.keys(log).filter((k) => log[k] > 0).sort()) {
    run = prev && shift(prev, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return { current, best };
}

const WEEKS = 26;
const LEVELS = ['bg-line', 'bg-amb opacity-30', 'bg-amb opacity-50', 'bg-amb opacity-75', 'bg-amb'];

export function Streak({ log, today }) {
  const { current, best } = stats(log, today);
  const start = shift(today, -((WEEKS - 1) * 7 + toDate(today).getDay()));
  const days = Array.from({ length: (WEEKS - 1) * 7 + toDate(today).getDay() + 1 }, (_, i) => shift(start, i));
  return (
    <div className="bg-card border border-line rounded-xl p-4 space-y-3">
      <div className="flex justify-between items-baseline">
        <p className="font-display font-bold">Sequência: <span className="font-mono text-amb">{current}</span> {current === 1 ? 'dia' : 'dias'}</p>
        <p className="text-xs text-mute">Recorde: <span className="font-mono">{best}</span></p>
      </div>
      {/* rtl faz o scroll começar na semana atual em telas estreitas */}
      <div className="overflow-x-auto" dir="rtl">
        <div dir="ltr" className="grid grid-flow-col grid-rows-7 gap-[3px] w-max mx-auto">
          {days.map((k) => {
            const n = log[k] || 0;
            const label = `${toDate(k).toLocaleDateString('pt-BR')}: ${n} concluída(s)`;
            return <div key={k} title={label} aria-label={label} role="img" className={'w-[11px] h-[11px] rounded-sm ' + LEVELS[Math.min(n, 4)]} />;
          })}
        </div>
      </div>
    </div>
  );
}

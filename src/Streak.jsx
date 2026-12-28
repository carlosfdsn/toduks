import { useState } from 'react';
import { Flame, Trophy } from 'lucide-react';
import { t as tr, locale } from './i18n.js';
import { dayKey, toDate, shift, streakOf } from './data.js';

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const repeatLabel = (r) => (r.length === 7 ? tr("Todo dia") : r.map((d) => tr(DAYS[d])).join(', '));

export function RepeatPicker({ value, onChange }) {
  const chip = (on) => 'h-9 rounded-lg border text-xs ' + (on ? 'border-amb bg-amb text-[#111113] font-semibold' : 'border-line bg-bg text-mute hover:text-fg');
  return (
    <div className="space-y-1.5" role="group" aria-label={tr("Repetir")}>
      <div className="grid grid-cols-7 gap-1">
        {DAYS.map((name, i) => (
          <button type="button" key={name} aria-pressed={value.includes(i)} className={chip(value.includes(i))}
            onClick={() => onChange(value.includes(i) ? value.filter((d) => d !== i) : [...value, i].sort())}>{tr(name)}</button>
        ))}
      </div>
      <button type="button" aria-pressed={value.length === 7} onClick={() => onChange(value.length === 7 ? [] : [0, 1, 2, 3, 4, 5, 6])} className={chip(value.length === 7) + ' w-full'}>{tr("Todo dia")}</button>
    </div>
  );
}

function stats(log, today) {
  const current = streakOf(log, today);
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
  const [picked,setPicked]=useState(null);
  const selected=picked&&picked<=today?picked:today;
  const start = shift(today, -((WEEKS - 1) * 7 + toDate(today).getDay()));
  const days=Array.from({length:WEEKS*7},(_,i)=>shift(start,i));
  const months=[];
  for(let i=0;i<WEEKS;i++){
    const date=toDate(days[i*7]);
    if(i===0||date.getMonth()!==toDate(days[(i-1)*7]).getMonth())months.push({column:i+1,label:date.toLocaleDateString(locale(),{month:'short'}).replace('.','')});
  }
  return <section className="bg-card border border-line rounded-xl p-3 space-y-2.5 min-w-0" aria-label={tr('Sequência de produtividade')}>
    <div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-1.5 font-display text-sm font-bold"><Flame size={16} className="text-amb"/>{tr('Sequência')}</h2><span className="text-[10px] text-mute">{tr('Últimos 6 meses')}</span></div>
    <div className="grid grid-cols-2 gap-2">
      <div className="rounded-lg bg-bg border border-line px-2.5 py-1.5"><div className="font-display text-xl font-bold leading-tight text-amb">{current}<span className="text-[11px] font-medium text-mute ml-1">{current===1?tr('dia'):tr('dias')}</span></div><p className="text-[11px] text-mute">{tr('Sequência atual')}</p></div>
      <div className="rounded-lg bg-bg border border-line px-2.5 py-1.5"><div className="font-display text-xl font-bold leading-tight flex items-center gap-1.5">{best}<Trophy size={13} className="text-mute"/></div><p className="text-[11px] text-mute">{tr('Recorde:').replace(':','')}</p></div>
    </div>
    <div className="space-y-1 min-w-0">
      <div className="grid gap-[2px] text-[9px] text-mute" style={{gridTemplateColumns:`repeat(${WEEKS}, minmax(0,1fr))`}}>{months.filter(m=>m.column<=WEEKS-1).map(m=><span key={m.column} className="capitalize whitespace-nowrap" style={{gridColumn:`${m.column} / span ${Math.min(3,WEEKS-m.column+1)}`}}>{m.label}</span>)}</div>
      <div className="grid grid-flow-col grid-rows-7 gap-[2px]" style={{gridTemplateColumns:`repeat(${WEEKS}, minmax(0,1fr))`}}>
      {days.map(k=>{
        if(k>today)return <span key={k} className="aspect-square"/>;
        const n=Math.max(0,log[k]||0),label=`${toDate(k).toLocaleDateString(locale())}: ${n}${tr(' concluída(s)')}`;
        return <button key={k} type="button" aria-label={label} title={label} onClick={()=>setPicked(k)} aria-pressed={selected===k} className={'relative aspect-square rounded-[2px] '+(selected===k?'ring-1 ring-amb ring-offset-1 ring-offset-card':'')}><span className={'absolute inset-0 rounded-[2px] '+LEVELS[Math.min(n,4)]}/></button>;
      })}
      </div>
    </div>
    <div className="flex justify-between items-center gap-2 text-[10px] text-mute"><span>{toDate(selected).toLocaleDateString(locale(),{day:'numeric',month:'short'})}: <strong className="text-fg font-semibold">{log[selected]||0}</strong>{tr(' concluída(s)')}</span><span className="flex items-center gap-[3px] shrink-0">{tr('Menos')}{LEVELS.map((level,i)=><span key={i} className={'w-[8px] h-[8px] rounded-[2px] '+level}/>)}{tr('Mais')}</span></div>
  </section>;
}

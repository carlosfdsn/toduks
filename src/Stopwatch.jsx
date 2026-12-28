import { useEffect, useState } from 'react';
import { Timer, Play, Pause, RotateCcw } from 'lucide-react';
import { t as tr } from './i18n.js';
import { box, primary } from './ui.jsx';
import { EMPTY_STOPWATCH, normalizeStopwatch, elapsedTime, changeStopwatch, stopwatchText } from './stopwatch.js';

export default function Stopwatch({userId, visible=true}) {
  const key='toduks:stopwatch:'+userId;
  const [state,setState]=useState(()=>{
    try{return normalizeStopwatch(JSON.parse(localStorage.getItem(key)));}
    catch{return {...EMPTY_STOPWATCH};}
  });
  const [now,setNow]=useState(Date.now);
  const running=state.startedAt!==null;
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}},[key,state]);
  useEffect(()=>{
    if(!running||!visible)return;
    const tick=()=>setNow(Date.now());
    tick();
    const timer=setInterval(tick,250);
    window.addEventListener('focus',tick);document.addEventListener('visibilitychange',tick);
    return ()=>{clearInterval(timer);window.removeEventListener('focus',tick);document.removeEventListener('visibilitychange',tick);};
  },[running,visible]);
  const change=action=>{const timestamp=Date.now();setState(s=>changeStopwatch(s,action,timestamp));setNow(timestamp);};
  return <section hidden={!visible} aria-label={tr('Cronômetro')} className={box+' p-3 space-y-2'}>
    <div className="flex items-center justify-between gap-2"><h2 className="font-display font-bold text-sm flex items-center gap-1.5"><Timer size={16} className="text-amb"/>{tr('Cronômetro')}</h2><span className={'flex items-center gap-1.5 text-[10px] '+(running?'text-amb':'text-mute')}><span className={'w-1.5 h-1.5 rounded-full '+(running?'bg-amb':'bg-mute')}/>{tr(running?'Em andamento':state.elapsed?'Pausado':'Pronto')}</span></div>
    <div role="timer" aria-label={tr('Tempo decorrido')} className="bg-bg border border-line rounded-lg py-1.5 px-2 text-center font-mono text-[clamp(1.25rem,6vw,1.8rem)] font-semibold tabular-nums tracking-tight">{stopwatchText(elapsedTime(state,now))}</div>
    <div className="flex gap-2">
      <button type="button" onClick={()=>change(running?'pause':'start')} className={primary+' min-h-9 flex-1 flex items-center justify-center gap-1.5 px-2 text-xs'}>{running?<Pause size={15}/>:<Play size={15}/>} {tr(running?'Pausar':state.elapsed?'Continuar':'Iniciar')}</button>
      <button type="button" onClick={()=>change('reset')} disabled={!running&&!state.elapsed} aria-label={tr('Zerar cronômetro')} title={tr('Zerar cronômetro')} className={box+' min-h-9 min-w-10 grid place-items-center text-mute hover:text-fg disabled:opacity-40'}><RotateCcw size={16}/></button>
    </div>
  </section>;
}

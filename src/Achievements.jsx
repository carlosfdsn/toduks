import { motion } from 'framer-motion';
import { Trophy, Flame, Check, Crown, ListChecks, Target, FolderKanban, Gift, Coins, Lock, Medal, Sparkles } from 'lucide-react';
import { t as tr, locale } from './i18n.js';
import { ACHIEVEMENTS, achievementMetrics } from './productivity.js';
import { box, num } from './ui.jsx';
const ICONS={check:Check,crown:Crown,flame:Flame,list:ListChecks,target:Target,folder:FolderKanban,gift:Gift,coins:Coins};
const TIER={bronze:'bg-orange-900/15 border-orange-500/60 text-orange-500',silver:'bg-slate-400/15 border-slate-400/60 text-slate-400',gold:'bg-amber-500/15 border-amber-500/60 text-amber-500'};
export function MedalBadge({achievement,unlocked,size='normal'}) {
  const Icon=ICONS[achievement.icon]||Medal;
  return <span className={'relative rounded-2xl border grid place-items-center shrink-0 '+(size==='small'?'w-9 h-9':'w-14 h-14')+' '+(unlocked?TIER[achievement.tier]:'bg-bg text-mute border-line')}>
    <Icon size={size==='small'?17:25}/><span aria-hidden="true" className="absolute -bottom-1 -right-1 rounded-full bg-card border border-line p-0.5">{unlocked?<Check size={11} className="text-green-500"/>:<Lock size={11}/>}</span>
  </span>;
}
export default function Achievements({data,today}) {
  const earned=data.achievements||{},metrics=achievementMetrics(data,today),count=Object.keys(earned).length;
  return <section className="space-y-4">
    <div className={box+' p-5 space-y-3'}><div className="flex items-center gap-3"><div className="bg-amb/15 rounded-xl p-3 text-amb"><Trophy size={25}/></div><div className="flex-1"><h2 className="font-display font-bold text-xl">{tr('Conquistas')}</h2><p className="text-sm text-mute">{count}/{ACHIEVEMENTS.length} {tr('medalhas desbloqueadas')}</p></div></div>
      <div className="h-2 bg-line rounded-full overflow-hidden" role="progressbar" aria-label={tr('Medalhas desbloqueadas')} aria-valuenow={count} aria-valuemin={0} aria-valuemax={ACHIEVEMENTS.length}><div className="bg-amb h-full rounded-full" style={{width:count/ACHIEVEMENTS.length*100+'%'}}/></div>
    </div>
    <div className="grid sm:grid-cols-2 gap-3">
    {ACHIEVEMENTS.map(a=>{const on=!!earned[a.id],n=Math.min(a.target,metrics[a.metric]);return <motion.article layout key={a.id} className={box+' p-4 space-y-3 '+(on?'':'opacity-80')}>
      <div className="flex gap-3 items-start"><MedalBadge achievement={a} unlocked={on}/><div className="min-w-0 flex-1"><h3 className="font-semibold break-words">{tr(a.title)}</h3><p className="text-xs text-mute">{tr(a.desc)}</p><span className={'text-[10px] font-semibold '+(on?'text-amb':'text-mute')}>{tr(a.tier==='gold'?'Ouro':a.tier==='silver'?'Prata':'Bronze')} · {tr(on?'Desbloqueada':'Bloqueada')}</span></div></div>
      <div className="space-y-1"><div className="flex justify-between text-xs text-mute"><span>{on?new Date(earned[a.id]).toLocaleDateString(locale()):tr('Progresso')}</span><span className="font-mono">{num(on?a.target:n)}/{num(a.target)}</span></div><div className="h-1.5 bg-line rounded-full overflow-hidden"><div className="bg-amb h-full rounded-full" style={{width:(on?100:n/a.target*100)+'%'}}/></div></div>
    </motion.article>})}
    </div>
  </section>;
}
export function AchievementToast({ids,onClose,onOpen}) {
  const items=ACHIEVEMENTS.filter(a=>ids.includes(a.id));
  if(!items.length)return null;
  return <motion.div role="status" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="fixed z-50 bottom-4 right-4 left-4 sm:left-auto sm:w-80 bg-card border border-amb rounded-xl p-3 shadow-xl flex gap-3 items-center">
    <MedalBadge achievement={items[0]} unlocked size="small"/><button type="button" onClick={onOpen} className="flex-1 text-left"><div className="flex gap-1 items-center text-xs text-amb font-bold"><Sparkles size={13}/>{tr('Nova conquista!')}</div><div className="text-sm font-semibold">{tr(items[0].title)}{items.length>1?' +'+(items.length-1):''}</div></button><button type="button" onClick={onClose} aria-label={tr('Fechar')} className="p-2 text-mute">×</button>
  </motion.div>;
}

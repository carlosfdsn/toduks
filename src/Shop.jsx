import { useRef, useState } from 'react';
import { ShoppingBag, Utensils, Gamepad2, Laptop, Clapperboard, BookOpen, HeartPulse, Shirt, Plane, Home, Ticket, Gift, Plus, Pencil, Search, Check, Wallet, History, PackageOpen, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { t as tr, locale } from './i18n.js';
import { REWARD_CATEGORIES, rewardCategory, rewardCost, detectRewardCategory, parseRewardPrice, getRewardList } from './shopRules.js';
import { uid } from './data.js';
import { box, primary, num, Duk, Del, card } from './ui.jsx';

const ICONS={food:Utensils,hobbies:Gamepad2,electronics:Laptop,entertainment:Clapperboard,education:BookOpen,wellness:HeartPulse,fashion:Shirt,travel:Plane,home:Home,experiences:Ticket,other:Gift};
const COLORS={food:'text-orange-600 dark:text-orange-300 bg-orange-500/10',hobbies:'text-violet-600 dark:text-violet-300 bg-violet-500/10',electronics:'text-sky-600 dark:text-sky-300 bg-sky-500/10',entertainment:'text-pink-600 dark:text-pink-300 bg-pink-500/10',education:'text-indigo-600 dark:text-indigo-300 bg-indigo-500/10',wellness:'text-emerald-600 dark:text-emerald-300 bg-emerald-500/10',fashion:'text-rose-600 dark:text-rose-300 bg-rose-500/10',travel:'text-cyan-600 dark:text-cyan-300 bg-cyan-500/10',home:'text-teal-600 dark:text-teal-300 bg-teal-500/10',experiences:'text-yellow-700 dark:text-yellow-300 bg-yellow-500/10',other:'text-amb bg-amb/10'};
function RewardIcon({category,small=false}) {
 const Icon=ICONS[category]||Gift;
 return <span data-reward-icon={category} className={'shrink-0 rounded-lg grid place-items-center '+(small?'w-8 h-8':'w-11 h-11')+' '+(COLORS[category]||COLORS.other)}><Icon size={small?16:21}/></span>;
}
const currency=n=>n.toLocaleString(locale(),{style:'currency',currency:'BRL'});
const initial={name:'',desc:'',category:'auto',price:'',priceUnit:'brl'};
function RewardForm({onSave,editing,onCancel,formRef}) {
 const [draft,setDraft]=useState(()=>editing?{...editing,price:editing.priceUnit==='duks'?String(rewardCost(editing.price)):editing.price.toFixed(2).replace('.',locale()==='pt-BR'?',':'.')}:initial);
 const [details,setDetails]=useState(!!editing?.desc);
 const category=draft.category==='auto'?detectRewardCategory(draft.name,draft.desc):draft.category;
 const price=parseRewardPrice(draft.price,draft.priceUnit),cost=rewardCost(price);
 const patch=p=>setDraft(d=>({...d,...p}));
 return <form ref={formRef} className={box+' p-3 sm:p-4 space-y-3'} onSubmit={e=>{e.preventDefault();if(!draft.name.trim()||!cost)return;onSave({...draft,id:editing?.id||uid(),name:draft.name.trim(),category,price});if(!editing){setDraft(initial);setDetails(false);}}}>
  {editing&&<div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-sm">{tr('Editar recompensa')}</h3><button type="button" onClick={onCancel} aria-label={tr('Cancelar edição')} className="text-mute hover:text-fg p-1"><X size={17}/></button></div>}
  <div className="grid grid-cols-1 min-[480px]:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_auto_auto] gap-2 items-center">
   <div className="flex min-w-0 items-center gap-2">
    <RewardIcon category={category} small/>
    <input value={draft.name} onChange={e=>patch({name:e.target.value})} placeholder={tr('Nova recompensa pessoal...')} aria-label={tr('Item desejado')} maxLength={120} className="flex-1 min-w-0 bg-bg border border-line rounded-lg h-10 px-3 text-sm"/>
   </div>
   <div className="flex gap-1 min-w-0">
    <select aria-label={tr('Unidade de preço')} value={draft.priceUnit} onChange={e=>patch({priceUnit:e.target.value,price:''})} className="h-10 rounded-lg border border-line bg-bg text-sm px-2 shrink-0"><option value="brl">R$</option><option value="duks">duks</option></select>
    <input value={draft.price} onChange={e=>patch({price:e.target.value})} placeholder={draft.priceUnit==='duks'?'250':'0,00'} aria-label={tr(draft.priceUnit==='duks'?'Valor em duks':'Valor em reais')} inputMode={draft.priceUnit==='duks'?'numeric':'decimal'} maxLength={18} className="min-w-0 flex-1 w-20 sm:w-24 h-10 rounded-lg border border-line bg-bg px-2 text-sm font-mono"/>
   </div>
   <button type="submit" aria-label={tr(editing?'Salvar recompensa':'Adicionar recompensa')} disabled={!draft.name.trim()||!cost} className={primary+' min-h-10 px-3 flex items-center justify-center gap-1.5 text-sm min-[480px]:col-span-2 lg:col-span-1'}>{editing?<Check size={17}/>:<Plus size={18}/>}<span>{tr(editing?'Salvar':'Adicionar')}</span></button>
  </div>
  <div className="flex flex-wrap items-center justify-between gap-2">
   <div className="flex items-center gap-2 min-w-0 flex-wrap"><label htmlFor="reward-category" className="text-xs text-mute">{tr('Categoria')}</label><select id="reward-category" aria-label={tr('Categoria da recompensa')} value={draft.category} onChange={e=>patch({category:e.target.value})} className="rounded-md border border-line bg-bg px-2 py-1.5 text-xs min-w-0 max-w-full"><option value="auto">{tr('Automática')}{draft.name.trim()?' · '+tr(rewardCategory(category).label):''}</option>{REWARD_CATEGORIES.map(c=><option value={c.id} key={c.id}>{tr(c.label)}</option>)}</select></div>
   <div className="flex items-center gap-2 text-xs">{cost>0&&<span className="font-mono text-amb flex items-center gap-1">{num(cost)}<Duk className="w-4 h-4"/></span>}<button type="button" className="text-mute hover:text-fg flex items-center gap-1 p-1" onClick={()=>setDetails(v=>!v)} aria-expanded={details}>{tr('Descrição')}<ChevronDown size={14} className={details?'rotate-180':''}/></button></div>
  </div>
  {details&&<textarea value={draft.desc} onChange={e=>patch({desc:e.target.value})} maxLength={1000} rows={2} placeholder={tr('Descreva sua recompensa (opcional)')} aria-label={tr('Descrição da recompensa')} className="w-full bg-bg border border-line rounded-lg p-2.5 text-sm resize-y"/>}
 </form>;
}
function RewardCard({reward:r,balance,onEdit,onRemove,onRedeem}) {
 const cost=rewardCost(r.price),pct=Math.floor(Math.max(0,Math.min(100,balance/cost*100))),ready=balance>=cost;
 return <motion.li {...card} className={box+' p-3.5 sm:p-4 flex flex-col gap-3 min-w-0 hover:border-mute/40 transition-colors'}>
  <div className="flex items-start gap-3">
   <RewardIcon category={r.category}/>
   <div className="flex-1 min-w-0"><h3 className="font-display text-[15px] font-bold break-words leading-snug">{r.name}</h3>{r.desc&&<p className="mt-1 text-xs text-mute whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{r.desc}</p>}{r.priceUnit!=='duks'&&<p className="text-xs text-mute mt-1">{currency(r.price)}</p>}</div>
   <div className="flex items-center shrink-0 gap-0.5"><button type="button" aria-label={tr('Editar recompensa')+': '+r.name} onClick={()=>onEdit(r)} className="p-1.5 rounded-md text-mute hover:text-fg hover:bg-line"><Pencil size={15}/></button><Del name={r.name} onClick={()=>onRemove(r.id)}/></div>
  </div>
  <div className="mt-auto space-y-2">
   <div className="flex items-center justify-between gap-2 text-xs text-mute"><span className={'truncate '+(ready?'text-amb':'')}>{ready?tr('Pronto para resgatar'):tr('Faltam')+' '+num(cost-balance)+' duks'}</span><span className="font-mono">{pct}%</span></div>
   <div className="h-1.5 bg-line rounded-full overflow-hidden" role="progressbar" aria-label={tr('Progresso de ')+r.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><div className="h-full bg-amb rounded-full transition-all" style={{width:pct+'%'}}/></div>
   <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
    <span className="text-xs text-mute truncate">{tr(rewardCategory(r.category).label)}</span>
    <button type="button" disabled={!ready} aria-label={tr('Resgatar')+': '+r.name+' · '+num(cost)+' duks'} title={tr('Resgatar')} onClick={()=>onRedeem(r.id)} className={(ready?primary:'rounded-lg bg-line text-mute disabled:cursor-not-allowed')+' flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-xs font-semibold'}><Duk className="w-4 h-4"/><span className="font-mono">{num(cost)}</span>{ready&&<Check size={13}/>}</button>
   </div>
  </div>
 </motion.li>;
}
export default function Shop({rewards,balance,history,onSave,onRedeem,onRemove}) {
 const [category,setCategory]=useState('all'),[query,setQuery]=useState(''),[sort,setSort]=useState('asc'),[status,setStatus]=useState('available'),[editing,setEditing]=useState(null);
 const formRef=useRef(null);
 const available=rewards.filter(r=>!r.redeemed),redeemed=rewards.filter(r=>r.redeemed).sort((a,b)=>(b.redeemedAt||0)-(a.redeemedAt||0));
 const active=status==='available'?available:redeemed;
 const categories=REWARD_CATEGORIES.filter(c=>active.some(r=>r.category===c.id));
 const shown=getRewardList(rewards,{category,query,sort,status});
 const recent=history.filter(h=>h.amount<0&&h.label.startsWith('Resgate: ')).slice(0,5);
 const edit=r=>{setEditing(r);requestAnimationFrame(()=>formRef.current?.scrollIntoView({block:'nearest',behavior:'smooth'}));};
 return <section className="space-y-4 min-w-0">
  <header className="flex flex-wrap items-start justify-between gap-3">
   <div><h2 className="font-display font-bold text-2xl tracking-tight">{tr('Loja & Recompensas')}</h2><p className="text-sm text-mute mt-1">{tr('Troque seus duks por recompensas que você escolhe.')}</p></div>
   <div className={box+' px-3 py-2 flex items-center gap-2 text-sm'}><Wallet className="text-amb" size={18}/><span className="text-mute">{tr('Saldo:')}</span><span className="font-mono font-semibold text-amb flex items-center gap-1">{num(balance)}<Duk className="w-5 h-5"/></span></div>
  </header>
  <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_260px] xl:grid-cols-[minmax(0,1fr)_280px] gap-4 items-start">
   <div className="space-y-3 min-w-0">
    <RewardForm key={editing?.id||'new'} editing={editing} formRef={formRef} onCancel={()=>setEditing(null)} onSave={r=>{onSave(r);setEditing(null);setCategory('all');setStatus('available');setQuery('');}}/>
    <div className="flex items-center justify-between gap-2 flex-wrap">
      <div role="group" aria-label={tr('Situação da recompensa')} className="flex items-center gap-1 rounded-lg bg-card border border-line p-1">
        {[['available','Disponíveis',available.length],['redeemed','Resgatadas',redeemed.length]].map(([v,l,n])=><button type="button" key={v} aria-pressed={status===v} onClick={()=>{setStatus(v);setCategory('all');}} className={'rounded-md px-2.5 py-1.5 text-xs font-medium '+(status===v?'bg-line text-fg':'text-mute hover:text-fg')}>{tr(l)} <span className="font-mono opacity-70">{n}</span></button>)}
      </div>
      <div className="flex gap-2 items-center w-full sm:w-auto min-w-0">
       <label className={box+' flex items-center gap-2 px-2 min-w-0 flex-1'}><Search size={15} className="text-mute shrink-0"/><input value={query} onChange={e=>setQuery(e.target.value)} aria-label={tr('Buscar recompensa')} placeholder={tr('Buscar...')} className="w-24 sm:w-32 h-9 min-w-0 flex-1 text-sm bg-transparent outline-none"/></label>
       <select value={sort} onChange={e=>setSort(e.target.value)} aria-label={tr('Ordenar recompensas')} className={box+' h-9 px-2 max-w-[140px] min-w-0 shrink-0 text-xs'}><option value="asc">{tr('Menor preço')}</option><option value="desc">{tr('Maior preço')}</option><option value="newest">{tr('Mais recentes')}</option></select>
      </div>
    </div>
    <div className="flex items-center flex-wrap gap-1.5" role="group" aria-label={tr('Filtrar por categoria')}>
      <button type="button" aria-pressed={category==='all'} onClick={()=>setCategory('all')} className={'px-2.5 py-1.5 rounded-lg text-xs border '+(category==='all'?'bg-line border-line font-semibold':'border-line text-mute hover:text-fg')}>{tr('Todas')} <span className="font-mono">{active.length}</span></button>
      {categories.map(c=>{const Icon=ICONS[c.id];return <button type="button" key={c.id} aria-pressed={category===c.id} onClick={()=>setCategory(c.id)} className={'px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 text-xs border '+(category===c.id?'bg-line border-line font-semibold':'border-line text-mute hover:text-fg')}><Icon size={14}/>{tr(c.label)}</button>})}
    </div>
    <ul className="grid gap-3 min-[600px]:grid-cols-2">
      <AnimatePresence initial={false}>
      {shown.map(r=>status==='available'?<RewardCard key={r.id} reward={r} balance={balance} onEdit={edit} onRedeem={onRedeem} onRemove={onRemove}/>:<motion.li key={r.id} {...card} className={box+' p-4 flex items-center gap-3 min-w-0'}><RewardIcon category={r.category}/><div className="min-w-0 flex-1"><h3 className="font-display font-semibold break-words">{r.name}</h3><p className="text-xs text-mute mt-1">{tr(rewardCategory(r.category).label)}{r.redeemedAt?' · '+new Date(r.redeemedAt).toLocaleDateString(locale()):''}</p></div><div className="text-xs font-mono flex items-center gap-1 text-amb shrink-0">{num(r.redeemedCost||rewardCost(r.price))}<Duk/></div><Del name={r.name} onClick={()=>onRemove(r.id)}/></motion.li>)}
      </AnimatePresence>
    </ul>
    {!shown.length&&<div className={box+' p-6 sm:p-10 text-center space-y-2'}><span className="grid place-items-center w-12 h-12 bg-bg border border-line rounded-xl mx-auto text-amb"><ShoppingBag size={23}/></span><h3 className="font-display font-semibold">{tr(query||category!=='all'?'Nenhuma recompensa neste filtro.':status==='redeemed'?'Nenhuma recompensa resgatada.':'Sua loja começa aqui')}</h3>{!active.length&&status==='available'&&<p className="text-sm text-mute">{tr('Adicione algo que você quer conquistar.')}</p>}</div>}
   </div>
   <aside className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 min-w-0">
    <section className={box+' p-4 space-y-3'} aria-label={tr('Seu inventário')}><div className="flex items-center justify-between gap-2"><h3 className="font-display font-semibold flex gap-2 items-center text-sm"><PackageOpen size={17} className="text-amb"/>{tr('Seu inventário')}</h3><span className="text-xs text-mute font-mono">{redeemed.length}</span></div>
      {redeemed.slice(0,4).map(r=><div key={r.id} className="flex items-center gap-2 min-w-0"><RewardIcon category={r.category} small/><span className="text-sm truncate flex-1">{r.name}</span><Check size={15} className="shrink-0 text-emerald-500"/></div>)}
      {!redeemed.length&&<p className="text-xs text-mute">{tr('As recompensas resgatadas aparecem aqui.')}</p>}
      {!!redeemed.length&&<button type="button" onClick={()=>{setStatus('redeemed');setCategory('all');setQuery('');}} className="text-xs text-amb font-medium">{tr('Ver todas as resgatadas')}</button>}
    </section>
    <section className={box+' p-4 space-y-3'} aria-label={tr('Últimos resgates')}><h3 className="font-display font-semibold text-sm flex gap-2 items-center"><History size={17} className="text-amb"/>{tr('Últimos resgates')}</h3>
      {recent.map(h=><div key={h.id} className="flex justify-between gap-2 border-t border-line pt-2 min-w-0"><div className="min-w-0"><p className="text-xs font-medium break-words">{h.label.slice('Resgate: '.length)}</p><p className="text-[10px] text-mute">{new Date(h.at).toLocaleString(locale(),{dateStyle:'short',timeStyle:'short'})}</p></div><span className="font-mono text-xs text-amb flex items-center gap-1 shrink-0">{num(h.amount)}<Duk className="w-3.5 h-3.5"/></span></div>)}
      {!recent.length&&<p className="text-xs text-mute">{tr('Nenhum resgate no histórico.')}</p>}
    </section>
   </aside>
  </div>
 </section>;
}

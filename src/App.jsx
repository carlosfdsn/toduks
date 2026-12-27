import { useState, useEffect, useRef } from 'react';
import { Sun, Moon, Plus, Check, Trash2, Coins, Volume2, VolumeX, LogOut } from 'lucide-react';
import { motion, AnimatePresence, MotionConfig, animate, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { supabase } from './supabase.js';
import { useInitialData, useCloudSave } from './cloud.js';
import { Streak, RepeatPicker, repeatLabel, dayKey, isDone, isDue } from './Streak.jsx';

const CATS={
  trabalho:{label:'Trabalho',duks:600,words:'trabalho reuniao relatorio cliente email projeto apresentacao deploy planilha proposta contrato sprint chefe chamado glpi'},
  estudos:{label:'Estudos',duks:400,words:'estudar estudo ler leitura curso aula prova revisar exercicio livro capitulo ingles faculdade artigo resumo tcc ctf portswigger'},
  pessoal:{label:'Pessoal',duks:150,words:'academia treino correr mercado limpar lavar cozinhar medico dentista casa comprar pagar conta meditar arrumar cachorro farmacia caminhar'},
};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
// palavra inteira (com plural simples): "casa" não casa com "casaco"
const detect=text=>{
  const tokens=norm(text).split(/[^a-z]+/);
  return Object.keys(CATS).filter(k=>CATS[k].words.split(' ').some(w=>tokens.includes(w)||tokens.includes(w+'s')));
};
// Várias categorias valem a maior recompensa (somar permitiria marcar tudo para farmar duks)
const worth=cats=>Math.max(...cats.map(k=>CATS[k].duks));
const flip=(list,k)=>list.includes(k)?list.filter(x=>x!==k):[...list,k];
const num=n=>n.toLocaleString('pt-BR');
const parseBRL=s=>{
  const t=s.replace(/[R$\s]/g,'');
  const n=Number(t.includes(',')?t.replace(/\./g,'').replace(',','.'):/^\d{1,3}(\.\d{3})+$/.test(t)?t.replace(/\./g,''):t);
  return Number.isFinite(n)&&n>0?Math.round(n*100)/100:null;
};
const toDuks=brl=>Math.round(brl*1000);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

// Ponto de integração com a API Python: retornar o preço em reais (number) ou null.
async function fetchPrice(name){ return null; }

// Sons sintetizados com Web Audio: [frequência, início(s), duração(s)]
const SOUNDS={
  add:[[520,0,.07],[780,.06,.09]],
  done:[[660,0,.08],[880,.08,.08],[1320,.16,.18]],
  undo:[[520,0,.08],[390,.08,.12]],
  del:[[220,0,.08],[150,.06,.12]],
  redeem:[[523,0,.1],[659,.09,.1],[784,.18,.1],[1047,.27,.35]],
  toggle:[[600,0,.05]],
};
let audio;
function play(name){
  try{
    if(localStorage.getItem('toduks:mute')==='1')return;
  }catch(e){}
  try{
    audio??=new AudioContext();
    audio.resume();
    for(const [freq,at,dur] of SOUNDS[name]){
      const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime+at;
      osc.type=name==='del'?'triangle':'sine';
      osc.frequency.value=freq;
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(.15,t+.01);
      gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t+dur);
    }
  }catch(e){}
}

function initialDark(){
  try{const t=localStorage.getItem('toduks:theme');if(t)return t==='dark';}catch(e){}
  return matchMedia('(prefers-color-scheme: dark)').matches;
}

const box='bg-card border border-line rounded-xl';
const input='min-w-0 bg-transparent focus-visible:!outline-none text-[15px] placeholder:text-mute';
const primary='rounded-lg bg-amb text-[#111113] font-medium disabled:opacity-30 disabled:cursor-not-allowed';
const Del=({onClick,name})=><button onClick={onClick} aria-label={'Remover '+name} className="p-1.5 rounded-md text-mute hover:text-fg"><Trash2 size={16}/></button>;

// Props de entrada, saída e reordenação dos cards
const card={layout:true,initial:{opacity:0,y:-12,scale:.96},animate:{opacity:1,y:0,scale:1},exit:{opacity:0,x:60,transition:{duration:.2}},transition:{type:'spring',stiffness:400,damping:30}};

const party=(opts)=>confetti({colors:['#D97706','#F59E0B','#FCD34D'],disableForReducedMotion:true,...opts});

// Saldo que conta até o novo valor e mostra o ganho/gasto
function Balance({value}){
  const reduce=useReducedMotion();
  const [shown,setShown]=useState(value);
  const [delta,setDelta]=useState(null);
  const prev=useRef(value), current=useRef(value);
  useEffect(()=>{
    const diff=value-prev.current;
    prev.current=value;
    if(diff)setDelta({diff,key:Date.now()});
    const run=animate(current.current,value,{duration:reduce?0:.8,onUpdate:v=>{current.current=v;setShown(Math.round(v))}});
    return ()=>run.stop();
  },[value,reduce]);
  return <span className="relative font-mono font-bold text-lg">
    {num(shown)}
    <AnimatePresence>
      {delta&&<motion.span key={delta.key} aria-hidden="true" className="absolute right-0 top-full text-sm text-amb pointer-events-none"
        initial={{opacity:1,y:0}} animate={{opacity:0,y:24}} transition={{duration:1.2}}>
        {delta.diff>0?'+':''}{num(delta.diff)}
      </motion.span>}
    </AnimatePresence>
  </span>;
}

function Chips({selected,onToggle}){
  return <div className="flex flex-wrap gap-2" role="group" aria-label="Categorias">
    {Object.entries(CATS).map(([k,c])=>{
      const on=selected.includes(k);
      return <motion.button type="button" key={k} whileTap={{scale:.92}} aria-pressed={on} onClick={()=>onToggle(k)}
        className={'flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm '+(on?'border-amb bg-amb text-[#111113] font-semibold':'border-line bg-card text-mute')}>
        {on&&<Check size={14}/>}{c.label} <span className="font-mono text-xs">+{c.duks}</span>
      </motion.button>;
    })}
  </div>;
}

export default function Loader({userId,onLogout}){
  const key='toduks:v2:'+userId;
  const initial=useInitialData(key,userId);
  if(initial.error)return <div className="p-6 space-y-3"><p>Não foi possível carregar seus dados.</p><button onClick={initial.retry} className={primary+' px-4 py-2'}>Tentar novamente</button> <button onClick={onLogout} className="underline text-sm">Sair</button></div>;
  if(!initial.data)return <p className="p-6 text-mute">Carregando...</p>;
  return <App userId={userId} onLogout={onLogout} storageKey={key} initial={initial}/>;
}

function App({userId,onLogout,storageKey,initial}){
  const [data,setData]=useState(initial.data);
  const unsaved=useCloudSave(storageKey,userId,data,initial);
  const [dark,setDark]=useState(initialDark);
  const [title,setTitle]=useState('');
  const [filter,setFilter]=useState('Todas');
  const [item,setItem]=useState('');
  const [price,setPrice]=useState('');
  const {balance,tasks,rewards,log}=data;
  const [repeat,setRepeat]=useState([]);
  const [today,setToday]=useState(dayKey);
  // vira o dia mesmo com o app aberto
  useEffect(()=>{const i=setInterval(()=>setToday(dayKey()),30000);return ()=>clearInterval(i)},[]);
  const [view,setView]=useState('tarefas');
  const [mute,setMute]=useState(()=>{try{return localStorage.getItem('toduks:mute')==='1'}catch(e){return false}});
  const toggleMute=()=>{try{localStorage.setItem('toduks:mute',mute?'0':'1')}catch(e){}setMute(!mute);if(mute)play('toggle')};

  useEffect(()=>{document.documentElement.classList.toggle('dark',dark)},[dark]);
  const toggleTheme=()=>{play('toggle');setDark(!dark);try{localStorage.setItem('toduks:theme',dark?'light':'dark')}catch(e){}};

  const [picked,setPicked]=useState(null); // null = segue a detecção automática
  const [editing,setEditing]=useState(null);
  const selected=picked??detect(title);
  const addTask=()=>{
    if(!title.trim()||!selected.length)return;
    setData(d=>({...d,tasks:[{id:uid(),title:title.trim(),cats:selected,repeat,done:false},...d.tasks]}));
    setTitle('');
    setPicked(null);
    setRepeat([]);
    play('add');
  };
  // Saldo pode ficar negativo ao desmarcar algo já gasto: zerar permitiria farmar duks.
  const toggle=(id,e)=>{
    const done=isDone(tasks.find(x=>x.id===id),today);
    play(done?'undo':'done');
    if(!done){
      const b=e.currentTarget.getBoundingClientRect();
      party({particleCount:40,spread:60,startVelocity:25,origin:{x:(b.x+b.width/2)/innerWidth,y:(b.y+b.height/2)/innerHeight}});
    }setData(d=>{
    const t=d.tasks.find(x=>x.id===id), was=isDone(t,today);
    // o registro do dia alimenta o mapa; desmarcar retira do dia em que foi concluída
    const day=was?t.doneOn:today, log={...d.log};
    if(day)log[day]=Math.max(0,(log[day]||0)+(was?-1:1));
    return {...d,log,balance:d.balance+(was?-1:1)*worth(t.cats),
      tasks:d.tasks.map(x=>x.id===id?{...x,done:!was,doneOn:was?null:today}:x)};
  })};
  // Ajustar uma tarefa já concluída corrige o saldo pela diferença
  const changeCat=(id,k)=>{play('toggle');setData(d=>{
    const t=d.tasks.find(x=>x.id===id), cats=flip(t.cats,k);
    if(!cats.length)return d;
    return {...d,balance:d.balance+(isDone(t,today)?worth(cats)-worth(t.cats):0),tasks:d.tasks.map(x=>x.id===id?{...x,cats}:x)};
  })};
  const changeRepeat=(id,value)=>setData(d=>({...d,tasks:d.tasks.map(x=>x.id===id?{...x,done:isDone(x,today),repeat:value}:x)}));
  const patchTask=(id,p)=>setData(d=>({...d,tasks:d.tasks.map(x=>x.id===id?{...x,...p}:x)}));

  // Envia ao servidor a lista completa: apagar ou concluir remove o lembrete
  const reminders=JSON.stringify(tasks.filter(t=>t.remind&&(t.repeat?.length||!t.done))
    .map(t=>({id:t.id,title:t.title.slice(0,300),desc:t.desc??'',date:t.remind,repeat:t.repeat??[]})));
  const [offline,setOffline]=useState(false);
  useEffect(()=>{
    const ctrl=new AbortController();
    let timer;
    const sync=async()=>{
      try{
        const {data:{session}}=await supabase.auth.getSession();
        const res=await fetch('/api/reminders',{method:'PUT',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session?.access_token},body:reminders,signal:ctrl.signal});
        if(!res.ok)throw new Error(res.status);
        setOffline(false);
      }catch(e){
        if(ctrl.signal.aborted)return;
        setOffline(true);
        timer=setTimeout(sync,30000);
      }
    };
    timer=setTimeout(sync,800);
    return ()=>{ctrl.abort();clearTimeout(timer)};
  },[reminders]);
  const remove=(list,id)=>{play('del');setData(d=>({...d,[list]:d[list].filter(x=>x.id!==id)}))};
  const patchReward=(id,p)=>setData(d=>({...d,rewards:d.rewards.map(r=>r.id===id?{...r,...p}:r)}));
  const redeem=id=>{play('redeem');party({particleCount:180,spread:100,origin:{y:.7}});setData(d=>{
    const r=d.rewards.find(x=>x.id===id);
    if(!r||r.redeemed||d.balance<toDuks(r.price))return d;
    return {...d,balance:d.balance-toDuks(r.price),rewards:d.rewards.map(x=>x.id===id?{...x,redeemed:true}:x)};
  })};
  const addReward=async e=>{
    e.preventDefault();
    const name=item.trim();
    const value=parseBRL(price)??await fetchPrice(name);
    if(!name||!value)return;
    setData(d=>({...d,rewards:[{id:uid(),name,price:value,redeemed:false},...d.rewards]}));
    setItem('');setPrice('');
    play('add');
  };

  const list=tasks.map(t=>({...t,done:isDone(t,today),due:isDue(t,today)}));
  const shown=list.filter(t=>filter==='Todas'||(filter==='Concluídas'?t.done:!t.done&&t.due));
  const open=rewards.filter(r=>!r.redeemed), got=rewards.filter(r=>r.redeemed);

  return <MotionConfig reducedMotion="user"><div className="max-w-2xl mx-auto px-4">
    <header className="flex items-center justify-between py-4 border-b border-line">
      <h1 className="flex items-center gap-2 font-display text-3xl font-bold tracking-tight"><img src="/logo.svg" alt="" className="h-10 w-auto"/><span className="sr-only sm:not-sr-only">Toduks</span></h1>
      <div className="flex items-center gap-2">
        <div className={box+' h-11 px-3 flex items-center gap-2'} aria-live="polite">
          <Coins size={18} className="text-amb"/>
          <Balance value={balance}/>
          <span className="text-xs text-mute">duks</span>
        </div>
        <button onClick={toggleMute} aria-label={mute?'Ativar sons':'Silenciar sons'} className={box+' h-11 w-11 grid place-items-center'}>
          {mute?<VolumeX size={18}/>:<Volume2 size={18}/>}
        </button>
        <button onClick={toggleTheme} aria-label={dark?'Ativar modo claro':'Ativar modo escuro'} className={box+' h-11 w-11 grid place-items-center'}>
          {dark?<Sun size={18}/>:<Moon size={18}/>}
        </button>
        <button onClick={onLogout} aria-label="Sair" className={box+' h-11 w-11 grid place-items-center'}><LogOut size={18}/></button>
      </div>
    </header>

    {unsaved&&<p role="alert" className="mt-3 text-sm text-amb">Sem sincronizar com a nuvem. Os dados estão salvos neste navegador.</p>}

    <div className="mt-6"><Streak log={log} today={today}/></div>

    <nav className={box+' grid grid-cols-2 gap-1 p-1 mt-6'}>
      {[['tarefas','Tarefas'],['loja','Loja']].map(([id,label])=>
        <button key={id} onClick={()=>{if(view!==id){play('toggle');setView(id)}}} aria-current={view===id?'page':undefined} className="relative py-2 rounded-lg font-display font-semibold">
          {view===id&&<motion.span layoutId="tab" className="absolute inset-0 rounded-lg bg-line" transition={{type:'spring',stiffness:500,damping:35}}/>}
          <span className="relative">{label}</span>
        </button>)}
    </nav>

    <main className="py-6 overflow-x-clip">
      <AnimatePresence mode="wait" initial={false}>
      <motion.div key={view} initial={{opacity:0,x:view==='loja'?32:-32}} animate={{opacity:1,x:0}} exit={{opacity:0,x:view==='loja'?-32:32}} transition={{duration:.18}}>
      {view==='tarefas'?
      <section className="space-y-4 min-w-0">
        <h2 className="font-display text-xl font-bold">Tarefas</h2>
        <form onSubmit={e=>{e.preventDefault();addTask()}} className={box+' flex gap-2 p-1.5 pl-4 focus-within:!border-amb'}>
          <input className={input+' flex-1'} value={title} onChange={e=>{setTitle(e.target.value);if(!e.target.value)setPicked(null)}} placeholder="O que precisa ser feito?" aria-label="Nova tarefa"/>
          <button disabled={!selected.length||!title.trim()} aria-label="Adicionar tarefa" className={primary+' p-2'}><Plus size={20}/></button>
        </form>
        {title.trim()&&<div className="space-y-2">
          <RepeatPicker value={repeat} onChange={setRepeat}/>
          <Chips selected={selected} onToggle={k=>setPicked(flip(selected,k))}/>
          <p className="text-sm text-mute">{selected.length?<>Vale <span className="font-mono text-amb">+{num(worth(selected))} duks</span>{selected.length>1&&' (maior categoria)'}</>:'Escolha pelo menos uma categoria.'}</p>
        </div>}
        <div className="flex gap-1 text-sm">
          {['Todas','Pendentes','Concluídas'].map(f=><button key={f} onClick={()=>setFilter(f)} aria-pressed={filter===f} className={'px-3 py-1.5 rounded-lg '+(filter===f?'bg-line':'text-mute')}>{f}</button>)}
        </div>
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
          {shown.map(t=><motion.li key={t.id} {...card} className={box+' flex items-center gap-3 px-4 py-3'}>
            <button role="checkbox" aria-checked={t.done} aria-label={t.title} onClick={e=>toggle(t.id,e)} disabled={!t.due} className={'disabled:opacity-30 disabled:cursor-not-allowed w-6 h-6 shrink-0 rounded-md border grid place-items-center '+(t.done?'bg-amb border-amb text-[#111113]':'border-mute')}>{t.done&&<motion.span initial={{scale:0,rotate:-90}} animate={{scale:1,rotate:0}}><Check size={16}/></motion.span>}</button>
            <div className="flex-1 min-w-0">
              <p className={'break-words '+(t.done?'line-through text-mute':'')}>{t.title}</p>
              <button onClick={()=>setEditing(editing===t.id?null:t.id)} aria-expanded={editing===t.id} aria-label={'Ajustar categorias de '+t.title} className="text-xs text-mute underline decoration-dotted underline-offset-4 hover:text-fg">{t.cats.map(k=>CATS[k].label).join(', ')}{t.repeat?.length>0&&' | '+repeatLabel(t.repeat)}{' | Detalhes'}</button>
              {t.desc&&<p className="text-sm text-mute whitespace-pre-wrap break-words mt-1">{t.desc}</p>}
              {t.remind&&<p className="text-xs text-amb mt-1">Lembrete {t.repeat?.length?'a partir de':'em'} {t.remind.split('-').reverse().join('/')}{offline&&' (servidor de e-mail desligado)'}</p>}
              {editing===t.id&&<motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} className="overflow-hidden"><div className="pt-2 space-y-2">
                <textarea value={t.desc??''} onChange={e=>patchTask(t.id,{desc:e.target.value})} maxLength={2000} rows={3} placeholder="Descrição" aria-label="Descrição" className="w-full bg-bg border border-line rounded-lg p-2 text-sm"/>
                <label className="flex flex-wrap items-center gap-2 text-xs text-mute">Lembrar por e-mail em
                  <input type="date" min={today} value={t.remind??''} onChange={e=>patchTask(t.id,{remind:e.target.value})} className="bg-bg border border-line rounded-lg px-2 py-1 text-fg"/>
                </label>
              </div><div className="pt-2"><Chips selected={t.cats} onToggle={k=>changeCat(t.id,k)}/><div className="pt-2"><RepeatPicker value={t.repeat??[]} onChange={v=>changeRepeat(t.id,v)}/></div></div></motion.div>}
            </div>
            <span className={'font-mono text-sm '+(t.done?'text-mute':'text-amb')}>+{num(worth(t.cats))}</span>
            <Del name={t.title} onClick={()=>remove('tasks',t.id)}/>
          </motion.li>)}
          </AnimatePresence>
          {!shown.length&&<li className="text-sm text-mute py-6 text-center">Nenhuma tarefa neste filtro.</li>}
        </ul>
      </section>
      :
      <section className="space-y-4 min-w-0">
        <h2 className="font-display text-xl font-bold">Loja de recompensas</h2>
        <form onSubmit={addReward} className={box+' flex gap-2 p-1.5 pl-4 focus-within:!border-amb'}>
          <input className={input+' flex-1'} value={item} onChange={e=>setItem(e.target.value)} placeholder="O que você quer?" aria-label="Item desejado"/>
          <input className={input+' w-24 font-mono border-l border-line pl-3'} value={price} onChange={e=>setPrice(e.target.value)} inputMode="decimal" placeholder="R$" aria-label="Valor em reais"/>
          <button disabled={!item.trim()||!parseBRL(price)} aria-label="Adicionar recompensa" className={primary+' p-2'}><Plus size={20}/></button>
        </form>
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
          {open.map(r=>{
            const cost=toDuks(r.price), pct=Math.max(0,Math.min(100,balance/cost*100));
            return <motion.li key={r.id} {...card} whileHover={{y:-3}} className={box+' p-4 space-y-3'}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium break-words">{r.name}</p>
                  <label className="text-sm text-mute font-mono">R$ <input key={r.price} defaultValue={r.price.toFixed(2).replace('.',',')} inputMode="decimal" aria-label={'Preço de '+r.name}
                    onKeyDown={e=>e.key==='Enter'&&e.target.blur()}
                    onBlur={e=>{const v=parseBRL(e.target.value);v?patchReward(r.id,{price:v}):e.target.value=r.price.toFixed(2).replace('.',',')}}
                    className="w-24 bg-transparent border-b border-dashed border-line focus:border-amb outline-none"/></label>
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-mono font-bold">{num(cost)}</span><span className="text-xs text-mute">duks</span>
                  <Del name={r.name} onClick={()=>remove('rewards',r.id)}/>
                </div>
              </div>
              <div role="progressbar" aria-label={'Progresso de '+r.name} aria-valuenow={Math.floor(pct)} aria-valuemin={0} aria-valuemax={100} className="h-2 rounded-full bg-line overflow-hidden">
                <motion.div className="h-full bg-amb" initial={{width:0}} animate={{width:pct+'%'}} transition={{type:'spring',stiffness:80,damping:18}}/>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-mute">{balance>=cost?'Pronto para resgatar':<span>Faltam <span className="font-mono">{num(cost-balance)}</span> duks</span>}</span>
                <button onClick={()=>redeem(r.id)} disabled={balance<cost} className={primary+' px-4 py-1.5 text-sm'}>Resgatar</button>
              </div>
            </motion.li>;
          })}
          </AnimatePresence>
          {!open.length&&<li className="text-sm text-mute py-6 text-center">Adicione algo que você quer conquistar.</li>}
        </ul>
        {!!got.length&&<div className="text-sm text-mute">
          <h3 className="mb-1">Resgatados</h3>
          {got.map(r=><div key={r.id} className="flex items-center gap-2"><Check size={14}/><span className="flex-1">{r.name}</span><span className="font-mono">-{num(toDuks(r.price))}</span><Del name={r.name} onClick={()=>remove('rewards',r.id)}/></div>)}
        </div>}
      </section>}
      </motion.div>
      </AnimatePresence>
    </main>
  </div></MotionConfig>;
}

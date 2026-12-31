import { validNewDate, completionDates, recurrenceStart } from './schedule.js';
import { t as tr, setLanguage } from './i18n.js';
import { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { Tag, Repeat, Sun, Moon, Plus, Settings as Gear, CalendarDays, CircleCheck, FolderKanban, Trophy, Store, Zap, History as HistoryIcon } from 'lucide-react';
import { motion, AnimatePresence, MotionConfig, animate, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useTaskNotifications } from './notifications.js';
import { reminderConfigured } from './reminderRules.js';
import { useInitialData, useCloudSave } from './cloud.js';
import { Streak, RepeatPicker } from './Streak.jsx';
import { dayKey, timeKey, isDone, isDue, uid, allCats, detect, taskWorth, creditedWorth, bonusActive, toggleTask, setTaskCats, setTaskPriority, groupTasks, changeSubtask, reorderTask, redeemReward } from './data.js';
import { box, input, primary, num, Duk, Chips, Planning, Section, ReminderNotice } from './ui.jsx';
import Task from './Task.jsx';
import { useTouchReorder } from './touchReorder.js';
import History from './History.jsx';
import Settings from './Settings.jsx';
import Install from './Install.jsx';
import Calendar from './Calendar.jsx';
import Shop from './Shop.jsx';
import { saveReward, rewardCost } from './shopRules.js';
import Projects, { ProjectPicker } from './Projects.jsx';
import QuickTask from './QuickTask.jsx';
import Stopwatch from './Stopwatch.jsx';
import Tour, { needsTour, markTourSeen } from './Tour.jsx';
import Achievements, { AchievementToast } from './Achievements.jsx';
import { removeProject, removeGoal, projectLink, unlockAchievements, parseQuickTask } from './productivity.js';
import { loadPrefs, savePrefs, applyAppearance, isDark } from './prefs.js';

const DEFAULT_REMINDER={reminderMode:'none',reminderOffset:30,reminderUnit:'minutes',remind:'',remindTime:''};
const flip=(list,k)=>list.includes(k)?list.filter(x=>x!==k):[...list,k];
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
  const {sound,volume}=loadPrefs();
  if(!sound||!volume)return;
  try{
    audio??=new AudioContext();
    audio.resume();
    for(const [freq,at,dur] of SOUNDS[name]){
      const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime+at;
      osc.type=name==='del'?'triangle':'sine';
      osc.frequency.value=freq;
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(.2*volume/100,t+.01);
      gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t+dur);
    }
  }catch(e){}
}

const party=(opts)=>{
  const {confetti:on,motion:moving}=loadPrefs();
  if(!on||!moving)return;
  const accent=getComputedStyle(document.documentElement).getPropertyValue('--amb').trim();
  confetti({colors:[accent,'#FCD34D','#FAF9F5'],disableForReducedMotion:true,...opts});
};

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
  return <span className="relative font-mono font-bold text-sm sm:text-base tabular-nums">
    {num(shown)}
    <AnimatePresence>
      {delta&&<motion.span key={delta.key} aria-hidden="true" className="absolute right-0 top-full text-sm text-amb pointer-events-none"
        initial={{opacity:1,y:0}} animate={{opacity:0,y:24}} transition={{duration:1.2}}>
        {delta.diff>0?'+':''}{num(delta.diff)}
      </motion.span>}
    </AnimatePresence>
  </span>;
}

export default function Loader({userId,onLogout}){
  const key='toduks:v2:'+userId;
  const initial=useInitialData(key,userId);
  if(initial.error)return <div className="p-6 space-y-3"><p>{tr("Não foi possível carregar seus dados.")}</p><button onClick={initial.retry} className={primary+' px-4 py-2'}>{tr("Tentar novamente")}</button> <button onClick={onLogout} className="underline text-sm">{tr("Sair")}</button></div>;
  if(!initial.data)return <p className="p-6 text-mute">{tr("Carregando...")}</p>;
  return <App userId={userId} onLogout={onLogout} storageKey={key} initial={initial}/>;
}

function App({userId,onLogout,storageKey,initial}){
  const [data,setData]=useState(initial.data);
  const unsaved=useCloudSave(storageKey,userId,data,initial);
  const [prefs,setPrefs]=useState(loadPrefs);
  const setPref=(k,v,event)=>{
    if(k==='language')setLanguage(v);
    if(k!=='theme'||v===prefs.theme){setPrefs(p=>({...p,[k]:v}));return;}
    const apply=()=>{
      flushSync(()=>setPrefs(p=>({...p,theme:v})));
      applyAppearance({...prefs,theme:v});
    };
    if(!prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches||!document.startViewTransition||isDark(v)===isDark(prefs.theme)){
      apply();
      return;
    }
    const rect=(event?.currentTarget??document.activeElement)?.getBoundingClientRect?.();
    const x=event?.clientX||((rect?.left??0)+(rect?.width??innerWidth)/2);
    const y=event?.clientY||((rect?.top??0)+(rect?.height??innerHeight)/2);
    const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    try{
      document.startViewTransition(apply).ready.then(()=>document.documentElement.animate(
        {clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${radius}px at ${x}px ${y}px)`]},
        {duration:600,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'}
      )).catch(()=>{});
    }catch{apply()}
  };
  const dark=isDark(prefs.theme);
  useEffect(()=>{
    savePrefs(prefs);
    applyAppearance(prefs);
    const media=matchMedia('(prefers-color-scheme: dark)');
    const follow=()=>applyAppearance(prefs);
    media.addEventListener('change',follow);
    return ()=>media.removeEventListener('change',follow);
  },[prefs]);
  const [title,setTitle]=useState('');
  const [quickMode,setQuickMode]=useState(false);
  const [tourOpen,setTourOpen]=useState(()=>needsTour(userId));
  const closeTour=()=>{markTourSeen(userId);setTourOpen(false);};
  const [filter,setFilter]=useState('Todas');
  const {balance,tasks,rewards,log}=data;
  const projects=data.projects||[];
  const [activeProject,setActiveProject]=useState('');
  const [draftProject,setDraftProject]=useState({projectId:'',goalId:''});
  const [newBadges,setNewBadges]=useState([]);
  const seenBadges=useRef(data.achievements||{});
  const titleRef=useRef(null),focusDraft=useRef(false);
  const [repeat,setRepeat]=useState([]);
  const [now,setNow]=useState(()=>new Date());
  const today=dayKey(now), nowTime=timeKey(now);
  // Atualiza vencimentos e virada do dia mesmo com o app aberto.
  useEffect(()=>{const i=setInterval(()=>setNow(new Date()),10000);return ()=>clearInterval(i)},[]);
  const [view,setView]=useState('tarefas');
  const [calendarRequest,setCalendarRequest]=useState(0);
  useEffect(()=>{setData(d=>unlockAchievements(d,today));},[data,today]);
  useEffect(()=>{
    const earned=data.achievements||{};
    const ids=Object.keys(earned).filter(id=>!seenBadges.current[id]);
    seenBadges.current=earned;
    if(ids.length){setNewBadges(ids);play('redeem');}
  },[data.achievements]);
  useEffect(()=>{if(!newBadges.length)return;const timer=setTimeout(()=>setNewBadges([]),6500);return ()=>clearTimeout(timer);},[newBadges]);
  const beginTask=(projectId='',goalId='',date='')=>{
    if(!validNewDate(date,today))return;
    setQuickMode(false);setDraftProject({projectId,goalId});setRepeat([]);setDeadline(date);setDeadlineTime('');setFilter('Todas');setEditing(null);
    focusDraft.current=true;setView('tarefas');
    if(titleRef.current){titleRef.current.focus();titleRef.current.scrollIntoView({block:'nearest'});focusDraft.current=false;}
  };
  const openTask=id=>{setView('tarefas');setFilter('Todas');setEditing(id);};

  const toggleTheme=e=>{play('toggle');setPref('theme',dark?'light':'dark',e)};

  const [picked,setPicked]=useState(null);
  const [priority,setPriority]=useState(prefs.priority);
  useEffect(()=>setPriority(prefs.priority),[prefs.priority]);
  const [deadline,setDeadline]=useState('');
  const [deadlineTime,setDeadlineTime]=useState('');
  const [reminder,setReminder]=useState(DEFAULT_REMINDER);
  const cats=allCats(data.cats);
  const bonus=bonusActive(log,today);
  const [editing,setEditing]=useState(null);
  const [dragging,setDragging]=useState(null);
  const [dropTarget,setDropTarget]=useState(null);
  const selected=(picked??detect(title,cats)).filter(k=>cats[k]);
  const validDraft=validNewDate(deadline,today)&&(reminder.reminderMode!=='custom'||validNewDate(reminder.remind,today));
  const parsedQuick=parseQuickTask(title,today);
  if(!parsedQuick.deadline&&deadline)parsedQuick.deadline=deadline;
  if(!validNewDate(parsedQuick.deadline,today))parsedQuick.invalid=true;
  const clearDraft=()=>{
    setTitle('');setDraftProject({projectId:'',goalId:''});setPicked(null);setRepeat([]);setPriority(prefs.priority);
    setDeadline('');setDeadlineTime('');setReminder(DEFAULT_REMINDER);
  };
  const addTask=()=>{
    if(!title.trim()||!selected.length||!validDraft)return;
    setData(d=>({...d,tasks:[{id:uid(),createdOn:today,repeatStart:repeat.length?deadline||today:'',doneDates:[],title:title.trim(),cats:selected,repeat,done:false,priority,deadline:repeat.length?'':deadline,deadlineTime:repeat.length||deadline?deadlineTime:'',...reminder,...projectLink(draftProject,d.projects||[]),desc:'',subs:[]},...d.tasks]}));
    clearDraft();
    play('add');
  };
  const addQuick=parsed=>{
    if(!parsed.title||parsed.invalid||!validNewDate(parsed.deadline||deadline,today))return;
    const ids=detect(parsed.title,cats);
    setData(d=>({...d,tasks:[{id:uid(),createdOn:today,repeatStart:'',doneDates:[],title:parsed.title,cats:ids.length?ids:['pessoal'],repeat:[],done:false,priority:parsed.priority??prefs.priority,deadline:parsed.deadline||deadline,deadlineTime:parsed.deadlineTime,...DEFAULT_REMINDER,...projectLink(draftProject,d.projects||[]),desc:'',subs:[]},...d.tasks]}));
    clearDraft();setFilter('Todas');play('add');
  };
  const saveProject=p=>setData(d=>({...d,projects:(d.projects||[]).some(x=>x.id===p.id)?d.projects.map(x=>x.id===p.id?{...p,goals:x.goals}:x):[...(d.projects||[]),p]}));
  const saveGoal=(id,g)=>setData(d=>({...d,projects:d.projects.map(p=>p.id!==id?p:{...p,goals:p.goals.some(x=>x.id===g.id)?p.goals.map(x=>x.id===g.id?g:x):[...p.goals,g]})}));
  const toggle=(id,e)=>{
    const task=tasks.find(x=>x.id===id);if(!task||!isDue(task,today))return;
    const done=isDone(task,today);
    play(done?'undo':'done');
    if(!done){
      const b=e.currentTarget.getBoundingClientRect();
      party({particleCount:40,spread:60,startVelocity:25,origin:{x:(b.x+b.width/2)/innerWidth,y:(b.y+b.height/2)/innerHeight}});
    }
    setData(d=>toggleTask(d,id,today));
  };
  const changeCat=(id,k)=>{play('toggle');setData(d=>{
    const t=d.tasks.find(x=>x.id===id);
    return setTaskCats(d,id,flip(t.cats,k),today);
  })};
  const changeRepeat=(id,value)=>setData(d=>({...d,tasks:d.tasks.map(x=>{
    if(x.id!==id)return x;
    const changed=JSON.stringify(x.repeat)!==JSON.stringify(value);
    const done=isDone(x,today);
    const repeatStart=value.length?(changed?([today,recurrenceStart(x),x.repeat.length?'':x.deadline].sort().at(-1)):recurrenceStart(x)):'';
    return {...x,done,repeat:value,repeatStart,doneDates:completionDates(x),deadline:value.length?'':x.deadline,deadlineTime:value.length||x.deadline?x.deadlineTime:''};
  })}));

  const patchTask=(id,p)=>setData(d=>({...d,tasks:d.tasks.map(x=>{
    if(x.id!==id)return x;
    for(const key of ['deadline','remind','repeatStart'])if(key in p && p[key]!==x[key]&&!validNewDate(p[key],today))return x;
    return {...x,...p};
  })}));
  const changePriority=(id,priority)=>setData(d=>setTaskPriority(d,id,priority,today));

  const subAction=(id,action)=>setData(d=>changeSubtask(d,id,action,today));
  const moveTask=(group,source,target,position)=>setData(d=>reorderTask(d,group,source,target,position,today,nowTime));
  const clearDrag=()=>{setDragging(null);setDropTarget(null)};
  useTouchReorder({
    start:source=>{setDragging(source);setDropTarget(null)},
    hover:target=>setDropTarget(prev=>prev?.id===target?.id&&prev?.position===target?.position?prev:target),
    drop:moveTask, cancel:clearDrag,
  });
  const dropPosition=e=>{
    const rect=e.currentTarget.getBoundingClientRect();
    return e.clientY<rect.top+rect.height/2?'before':'after';
  };
  const dragProps=(group,items,index)=>{
    const id=items[index].id;
    const valid=dragging?.group===group&&dragging.id!==id;
    return {
      enabled:items.length>1, group,
      active:dragging?.id===id,
      position:dropTarget?.id===id?dropTarget.position:null,
      canUp:index>0,canDown:index<items.length-1,
      move:delta=>{
        const target=items[index+delta];
        if(target)moveTask(group,id,target.id,delta<0?'before':'after');
      },
      onStart:e=>{
        e.dataTransfer.effectAllowed='move';
        e.dataTransfer.setData('text/plain',id);
        const row=e.currentTarget.closest('li');
        if(row){const rect=row.getBoundingClientRect();e.dataTransfer.setDragImage?.(row,e.clientX-rect.left,e.clientY-rect.top)}
        setDragging({id,group});setDropTarget(null);
      },
      onEnd:clearDrag,
      onOver:e=>{
        if(!dragging)return;
        if(!valid){setDropTarget(null);return}
        e.preventDefault();
        e.dataTransfer.dropEffect='move';
        const position=dropPosition(e);
        setDropTarget(prev=>prev?.id===id&&prev.position===position?prev:{id,position});
      },
      onLeave:e=>{
        if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))setDropTarget(prev=>prev?.id===id?null:prev);
      },
      onDrop:e=>{
        if(!valid)return;
        e.preventDefault();
        moveTask(group,dragging.id,id,dropPosition(e));
        clearDrag();
      },
    };
  };

  const notifications=useTaskNotifications(tasks,userId,prefs.language,id=>{if(tasks.some(t=>t.id===id))openTask(id)});
  const remove=(list,id)=>{if(prefs.confirmDelete&&!confirm(tr("Remover este item?")))return;play('del');setData(d=>({...d,[list]:d[list].filter(x=>x.id!==id)}))};
  const redeem=id=>{
    const r=rewards.find(x=>x.id===id);
    if(!r||r.redeemed||balance<rewardCost(r.price))return;
    setData(d=>redeemReward(d,id));play('redeem');
    party({particleCount:180,spread:100,origin:{y:.7}});
  };
  const upsertReward=r=>{setData(d=>saveReward(d,r));play('add');};

  const list=tasks.map(t=>({...t,done:isDone(t,today),due:isDue(t,today)}));
  const shown=list.filter(t=>filter==='Todas'||(filter==='Concluídas'?t.done:!t.done&&t.due));
  const renderTask=(t,drag={enabled:false})=><Task key={t.id} t={t} cats={cats} today={today} nowTime={nowTime} notifications={notifications} projects={projects}
    value={t.done?creditedWorth(t,cats):taskWorth(t.cats,cats,t.priority,bonus)}
    open={editing===t.id} onOpen={()=>setEditing(t.id)} onClose={()=>setEditing(null)}
    onToggle={e=>toggle(t.id,e)} onRemove={()=>remove('tasks',t.id)}
    drag={drag} confirmDelete={prefs.confirmDelete} onSubAction={action=>subAction(t.id,action)}
    onPatch={p=>patchTask(t.id,p)} onPriority={p=>changePriority(t.id,p)} onCats={k=>changeCat(t.id,k)} onRepeat={v=>changeRepeat(t.id,v)}/>;
  const renderProjectTasks=items=>items.length>0&&<ul className={box+" task-list"}>{groupTasks(items,today,{},nowTime).flatMap(([,ts])=>ts.map(t=>renderTask(t)))}</ul>;
  const tabs=[['tarefas','Tarefas',CircleCheck],['projetos','Projetos',FolderKanban],['conquistas','Conquistas',Trophy],['loja','Loja',Store],['historico','Histórico',HistoryIcon]];
  const go=id=>{if(view!==id){play('toggle');setEditing(null);setView(id);window.scrollTo({top:0,behavior:'instant'});}};
  const shopView=view==='loja';
  const navigation=(mobile=false)=><nav aria-label={tr('Navegação principal')} className={(mobile?'grid grid-cols-5 gap-1 w-full':'flex items-center gap-1')+' rounded-xl bg-card border border-line p-1'}>
    {tabs.map(([id,label,Icon])=><button key={id} type="button" onClick={()=>go(id)} aria-current={view===id?'page':undefined} className={'flex items-center justify-center gap-1.5 rounded-lg px-1 sm:px-2 py-2 font-medium whitespace-nowrap min-w-0 text-[10px] sm:text-xs xl:px-3 '+(view===id?'bg-line text-fg':'text-mute hover:bg-line hover:text-fg')}><Icon size={15} className={(mobile?'hidden min-[480px]:inline-block ':'')+(view===id?'text-amb':'shrink-0')}/><span className="truncate">{tr(label)}</span></button>)}
  </nav>;
  return <MotionConfig reducedMotion={prefs.motion?'user':'always'}><div className="min-h-[100dvh]">
    <header className="sticky top-0 z-30 bg-bg/95 backdrop-blur border-b border-line">
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6">
        <div className="h-16 flex items-center justify-between gap-2 xl:gap-6">
          <button type="button" onClick={()=>go('tarefas')} aria-label="Toduks" className="flex items-center gap-2 shrink-0 font-display text-xl font-bold tracking-tight"><img src="/logo.svg" alt="" className="h-10 w-auto"/><span className="hidden min-[420px]:inline">Toduks</span></button>
          <div className="hidden lg:block min-w-0">{navigation()}</div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button type="button" aria-label={tr("Abrir calendário")} onClick={()=>setCalendarRequest(v=>v+1)} className={box+' h-10 w-9 sm:w-10 grid place-items-center '+(shopView?'':'lg:hidden')}><CalendarDays size={18}/></button>
            <div className={box+' h-10 px-2 sm:px-3 flex items-center gap-1.5 rounded-full border-amb/35'} aria-live="polite"><Duk className="w-5 h-5"/><Balance value={balance}/></div>
            <button onClick={toggleTheme} aria-label={dark?tr("Ativar modo claro"):tr("Ativar modo escuro")} className={box+' h-10 w-10 grid place-items-center'}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button>
            <button onClick={()=>go('ajustes')} aria-label={tr("Configurações")} aria-current={view==='ajustes'?'page':undefined} className={box+' h-10 w-10 grid place-items-center '+(view==='ajustes'?'!border-amb text-amb':'')}><Gear size={18}/></button>
          </div>
        </div>
        <div className="lg:hidden pb-2 overflow-x-auto">{navigation(true)}</div>
      </div>
    </header>
    <div className={'max-w-[1320px] mx-auto px-3 sm:px-6 py-4 lg:py-5 ' +(shopView?'':'lg:grid lg:grid-cols-[292px_minmax(0,1fr)] xl:grid-cols-[308px_minmax(0,1fr)] lg:gap-5 xl:gap-6 items-start')}>
    <div className="min-w-0 lg:order-2">
    {unsaved&&<p role="alert" className="mb-3 text-sm text-amb">{tr("Sem sincronizar com a nuvem. Os dados estão salvos neste navegador.")}</p>}
    <main className="pb-4 min-w-0">
      <AnimatePresence mode="wait" initial={false}>
      <motion.div key={view} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} transition={{duration:.18}}>
      {view==='tarefas'?
      <section className="space-y-4 min-w-0">
        <div className="flex items-center justify-between gap-2"><h2 className="font-display text-2xl tracking-tight font-bold">{tr("Tarefas")}</h2><span className="rounded-lg border border-line bg-card text-xs font-medium px-2.5 py-1.5 text-mute">{tasks.filter(t=>isDue(t,today)&&!isDone(t,today)).length} {tr("pendentes")}</span></div>
        <form onSubmit={e=>{e.preventDefault();quickMode?addQuick(parsedQuick):addTask()}} className={box+' flex gap-2 p-1.5 pl-4 focus-within:!border-amb'}>
          <input ref={node=>{titleRef.current=node;if(node&&focusDraft.current){node.focus();node.scrollIntoView({block:'nearest'});focusDraft.current=false;}}} className={input+' flex-1'} value={title} onChange={e=>{setTitle(e.target.value);if(!e.target.value)setPicked(null)}} maxLength={400} placeholder={tr(quickMode?'Estudar amanhã às 15h !alta':'O que precisa ser feito?')} aria-label={tr('Nova tarefa')}/>
          <button type="button" aria-pressed={quickMode} aria-label={tr('Modo rápido')} title={tr(quickMode?'Voltar ao modo normal':'Modo rápido')} onClick={()=>{setQuickMode(v=>!v);titleRef.current?.focus();}} className={'p-2 shrink-0 rounded-lg grid place-items-center '+(quickMode?'bg-amb/15 text-amb':'text-mute hover:text-amb hover:bg-line')}><Zap size={19}/></button>
          <button type="submit" disabled={quickMode?!parsedQuick.title||parsedQuick.invalid:!selected.length||!title.trim()||!validDraft} aria-label={tr(quickMode?'Criar tarefa rápida':'Adicionar tarefa')} className={primary+' p-2 shrink-0'}><Plus size={20}/></button>
        </form>
        {quickMode&&<QuickTask raw={title} parsed={parsedQuick} priority={prefs.priority} projectName={projects.find(p=>p.id===draftProject.projectId)?.title}/>}
        {!quickMode&&(title.trim()||deadline||draftProject.projectId)&&<div className={box+' p-4 space-y-5'}>
          <Planning priority={priority} deadline={deadline} deadlineTime={deadlineTime} reminder={{...reminder,deadline,deadlineTime,repeat}} notifications={notifications} showDeadline={!repeat.length} repeatStart={deadline||today} onRepeatStart={v=>setDeadline(v||today)}
            onPriority={setPriority} onDeadline={v=>{setDeadline(v);if(!v)setDeadlineTime('')}} onDeadlineTime={setDeadlineTime}
            onReminder={p=>setReminder(r=>({...r,...p}))}/>
          <ProjectPicker projects={projects} value={draftProject} onChange={p=>setDraftProject(v=>({...v,...p}))}/>
          <Section icon={Tag} title={tr("Categorias")}><Chips cats={cats} selected={selected} onToggle={k=>setPicked(flip(selected,k))}/></Section>
          <Section icon={Repeat} title={tr("Repetir")}><RepeatPicker value={repeat} onChange={setRepeat}/></Section>
          <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-sm text-mute">{selected.length?<>{tr("Vale")} <span className="font-mono text-amb">+{num(taskWorth(selected,cats,priority,bonus))} <Duk/></span>{selected.length>1&&tr(" (maior categoria)")}</>:tr("Escolha pelo menos uma categoria.")}</p>
            <button type="button" onClick={addTask} disabled={!selected.length||!title.trim()||!validDraft} className={primary+' px-4 py-2 text-sm shrink-0'}>{tr("Adicionar")}</button>
          </div>
        </div>}
        {!quickMode&&!validDraft&&<p role="alert" className="text-xs text-red-500">{tr('Selecione uma data igual ou posterior a hoje.')}</p>}
        {tasks.some(t=>reminderConfigured(t)&&(!t.done||t.repeat?.length>0))&&<ReminderNotice notifications={notifications}/>}
        {bonus&&<p className="text-sm text-amb">{tr("Bônus de sequência ativo: +10% duks")}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 text-sm">
          {['Todas','Pendentes','Concluídas'].map(f=><button key={f} onClick={()=>setFilter(f)} aria-pressed={filter===f} className={'px-3 py-1.5 rounded-lg '+(filter===f?'bg-line':'text-mute')}>{tr(f)}</button>)}
        </div>
        <div role="group" aria-label={tr("Ordenação das tarefas")} className="flex items-center justify-end gap-1 text-xs">
          <span className="text-mute mr-1">{tr("Ordenar")}</span>
          {[['auto','Automática'],['manual','Manual']].map(([mode,label])=><button key={mode} type="button"
            onClick={()=>setData(d=>({...d,taskSort:mode}))} aria-pressed={(data.taskSort||'auto')===mode}
            className={'px-2.5 py-1.5 rounded-lg '+((data.taskSort||'auto')===mode?'bg-line font-semibold':'text-mute')}>{tr(label)}</button>)}
        </div>
        </div>
        <div className="space-y-3">
          {groupTasks(shown,today,data.taskSort==='manual'?data.taskOrder:{},nowTime).map(([group,items])=>
            <section key={group} aria-label={tr(group)} className="space-y-1.5">
              <h3 className={'px-1 text-[11px] font-semibold uppercase tracking-wide '+(group==='Atrasadas'?'text-amb':'text-mute')}>{tr(group)}</h3>
              <ul className={box+' task-list'}>
                {items.map((t,index)=>renderTask(t,dragProps(group,items,index)))}
              </ul>
            </section>
          )}
          {!shown.length&&<p className="text-sm text-mute py-6 text-center">{tr("Nenhuma tarefa neste filtro.")}</p>}
        </div>
      </section>
      :view==='projetos'?<Projects projects={projects} tasks={list} today={today} selected={activeProject} onSelect={setActiveProject} onSave={saveProject}
        onDelete={id=>setData(d=>removeProject(d,id))} onGoal={saveGoal} onRemoveGoal={(p,g)=>setData(d=>removeGoal(d,p,g))}
        onAddTask={(p,g)=>beginTask(p,g)} renderTasks={renderProjectTasks}/>
      :view==='conquistas'?<Achievements data={data} today={today}/>
      :view==='loja'?<Shop rewards={rewards} balance={balance} history={data.history} onSave={upsertReward} onRedeem={redeem} onRemove={id=>remove('rewards',id)}/>
      :view==='historico'?<History history={data.history} onClear={()=>{play('del');setData(d=>({...d,history:[]}))}}/>:<Settings data={data} setData={setData} prefs={prefs} setPref={setPref} account={{userId,storageKey,onLogout,unsaved}} onTour={()=>{go('tarefas');setTourOpen(true);}}/>}
      </motion.div>
      </AnimatePresence>
    </main>
    </div>
    <aside id="mobile-calendar" className={shopView?'contents':'mt-2 pb-4 lg:mt-0 lg:pb-2 lg:sticky lg:top-20 lg:self-start lg:order-1 lg:max-h-[calc(100dvh-92px)] lg:overflow-y-auto space-y-3 sidebar-scroll'}>
      {!shopView&&prefs.streak&&<Streak log={log} today={today}/>}
      <Calendar showCompact={!shopView} tasks={tasks} projects={projects} today={today} openRequest={calendarRequest} onToggle={toggle} onProject={id=>{setActiveProject(id);setEditing(null);setView('projetos')}} onOpen={openTask} onAdd={date=>beginTask('','',date)}/>
      <Stopwatch key={userId} userId={userId} visible={!shopView}/>
      {!shopView&&<Install className="text-center"/>}
    </aside>
    {shopView&&<Install className="mt-5 text-center"/>}
    </div>
    <footer className="max-w-[1320px] mx-auto px-3 sm:px-6 pb-6 text-center text-xs text-mute"><a href="/legal.html" className="underline underline-offset-4">Privacidade, cookies, termos e direitos autorais</a> · © 2026 carlosfdsn</footer>
    {tourOpen&&<Tour onClose={closeTour} onNavigate={go}/>}
    <AchievementToast ids={tourOpen?[]:newBadges} onClose={()=>setNewBadges([])} onOpen={()=>{setNewBadges([]);setEditing(null);setView('conquistas')}}/>
  </div></MotionConfig>;
}

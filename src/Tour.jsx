import { useEffect,useRef,useState } from 'react';
import { CircleCheck, Zap, FolderKanban, CalendarDays, Timer, Trophy, Store, ChevronLeft, ChevronRight, X, Check, History } from 'lucide-react';
import { t as tr } from './i18n.js';
import { primary, secondary } from './ui.jsx';

const STEPS=[
 {icon:null,title:'Bem-vindo ao Toduks!',view:'tarefas',desc:'Organize sua rotina e transforme pequenas tarefas em grandes conquistas.',tips:['Você ganha duks virtuais ao concluir tarefas.','Use os duks para resgatar recompensas que você mesmo escolhe.']},
 {icon:CircleCheck,title:'1. Crie e conclua tarefas',view:'tarefas',desc:'Digite o que precisa fazer no campo principal. As opções de planejamento aparecem enquanto você escreve.',tips:['Escolha a categoria e a prioridade; adicione prazo, recorrência ou lembrete se precisar.','Clique no + para criar. Clique no título para editar, adicionar descrição e subtarefas.','Marque a caixa da tarefa quando terminar para receber seus duks.']},
 {icon:Zap,title:'2. Adicione tarefas em segundos',view:'tarefas',desc:'Clique no raio dentro do campo principal para ativar o modo rápido.',tips:['Experimente: Estudar amanhã às 15h !alta.','Confira a prévia de título, prazo, horário e prioridade. Pressione Enter ou + para salvar.','Clique no raio novamente para voltar ao modo normal.']},
 {icon:FolderKanban,title:'3. Organize seus projetos',view:'projetos',desc:'Na aba Projetos, crie um projeto para agrupar atividades de um objetivo maior.',tips:['Crie objetivos, defina prazos e vincule suas tarefas.','Acompanhe o progresso conforme completa tarefas e objetivos.']},
 {icon:CalendarDays,title:'4. Planeje sua rotina',view:'tarefas',desc:'O calendário mostra seus compromissos e prazos. Selecione um dia para consultar a agenda.',tips:['Alterne entre mês e semana, ou amplie usando o botão no canto.','Use + para criar uma tarefa naquela data. Ative notificações quando configurar um lembrete.','No celular, o calendário pode ser aberto pelo ícone no cabeçalho.']},
 {icon:Timer,title:'5. Cronometre seu foco',view:'tarefas',desc:'O cronômetro fica logo abaixo do calendário. Use-o para acompanhar o tempo dedicado a uma atividade.',tips:['Iniciar começa a contagem; Pausar permite retomar de onde parou.','O botão circular zera o tempo. A contagem continua ao trocar de aba ou recarregar no mesmo dispositivo.']},
 {icon:Trophy,title:'6. Construa sua sequência',view:'conquistas',desc:'O mapa de atividade registra as tarefas concluídas nos últimos seis meses.',tips:['Mantenha a sequência diária para receber bônus a partir do sétimo dia consecutivo.','Abra Conquistas para acompanhar medalhas, critérios e seu progresso.']},
 {icon:Store,title:'7. Crie suas recompensas',view:'loja',desc:'Na Loja, cadastre uma recompensa pessoal, como um livro, um café ou um jogo.',tips:['Informe o nome, a categoria e o custo em duks ou em reais.','Quando atingir o valor necessário, clique no preço para resgatar. O resgate não realiza compras reais.','Confira seu inventário e os últimos resgates.']},
 {icon:History,title:'8. Acompanhe e personalize',view:'historico',desc:'O Histórico registra os duks ganhos e gastos. Nas Configurações você pode adaptar o Toduks ao seu jeito.',tips:['Altere tema, idioma, sons, prioridades e categorias nas configurações.','Para rever este guia, abra Configurações → Sobre → Rever tour.']},
 {icon:Check,title:'Tudo pronto!',view:'tarefas',desc:'Comece criando sua primeira tarefa. Um passo de cada vez!',tips:['Você pode voltar a este tour a qualquer momento.']},
];
export const tourKey=id=>'toduks:tour:v1:'+id;
export function needsTour(id){try{return localStorage.getItem(tourKey(id))!=='seen';}catch{return true;}}
export function markTourSeen(id){try{localStorage.setItem(tourKey(id),'seen');}catch{}}

export default function Tour({onClose,onNavigate}) {
 const [step,setStep]=useState(0);
 const dialog=useRef(null),heading=useRef(null);
 const item=STEPS[step],Icon=item.icon,last=step===STEPS.length-1;
 useEffect(()=>{const d=dialog.current;d.showModal();return ()=>{if(d.open)d.close();};},[]);
 useEffect(()=>{heading.current?.focus();},[step]);
 const move=next=>{setStep(next);onNavigate(STEPS[next].view);};
 return <dialog ref={dialog} aria-labelledby="tour-title" onCancel={e=>{e.preventDefault();onClose();}} className="m-auto w-[calc(100%-1.5rem)] max-w-[480px] max-h-[92dvh] overflow-y-auto rounded-2xl border border-line bg-card text-fg shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-sm p-0">
   <div className="p-5 sm:p-6 space-y-5">
     <div className="flex items-center justify-between gap-2 text-xs text-mute"><span>{tr('Tour guiado')} · {step+1}/{STEPS.length}</span><button type="button" onClick={onClose} aria-label={tr('Fechar tour')} className="p-1.5 rounded-lg hover:bg-line"><X size={18}/></button></div>
     <div className="flex gap-1" role="progressbar" aria-label={tr('Progresso do tour')} aria-valuemin={0} aria-valuemax={STEPS.length} aria-valuenow={step+1}>{STEPS.map((_,i)=><span key={i} className={'h-1 flex-1 rounded-full '+(i<=step?'bg-amb':'bg-line')}/>)}</div>
     <div className="flex items-center gap-3"><div className="w-12 h-12 shrink-0 grid place-items-center rounded-xl bg-bg border border-line text-amb">{Icon?<Icon size={24}/>:<img src="/logo.svg" alt="" className="w-9 h-9"/>}</div><h2 ref={heading} tabIndex={-1} id="tour-title" className="font-display text-xl font-bold focus-visible:!outline-none">{tr(item.title)}</h2></div>
     <p className="text-sm leading-relaxed">{tr(item.desc)}</p>
     <ol className="space-y-2">{item.tips.map((tip,i)=><li key={tip} className="flex gap-2.5 rounded-lg bg-bg border border-line p-2.5 text-sm leading-relaxed"><span className="font-mono font-bold text-amb shrink-0 w-4">{i+1}.</span><span>{tr(tip)}</span></li>)}</ol>
     <div className="flex items-center justify-between flex-wrap gap-2 border-t border-line pt-4">
       <button type="button" onClick={onClose} className="text-xs text-mute hover:text-fg px-1 py-2">{tr('Pular tour')}</button>
       <div className="flex items-center gap-2 ml-auto">
        {step>0&&<button type="button" className={secondary+' flex items-center gap-1 !px-2.5'} onClick={()=>move(step-1)}><ChevronLeft size={15}/>{tr('Voltar')}</button>}
        <button type="button" className={primary+' flex items-center gap-1.5 px-3.5 py-2.5 text-sm'} onClick={()=>last?onClose():move(step+1)}>{tr(last?'Começar':step===0?'Iniciar tour':'Próximo')}{last?<Check size={16}/>:<ChevronRight size={16}/>}</button>
       </div>
     </div>
   </div>
 </dialog>;
}

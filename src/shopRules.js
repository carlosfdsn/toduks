// Reward categories are independent from task categories and their duks multipliers.
export const REWARD_CATEGORIES=[
 {id:'food',label:'Alimentação',words:'cafe coffee comida alimento alimentacao lanche almoço almoco jantar pizza sushi hamburguer burger restaurante restaurant chocolate bebida doce sorvete icecream snack breakfast lunch dinner ifood padaria pastel'},
 {id:'hobbies',label:'Hobbies',words:'hobby hobbies jogo jogos game games gaming steam videogame desenho pintura arte art musica music guitarra violao violino fotografia photography lego puzzle jardinagem garden artesanato knitting crochet'},
 {id:'electronics',label:'Eletrônicos',words:'eletronicos eletronico electronics computador computer notebook laptop pc celular smartphone tablet monitor teclado keyboard mouse headset fone headphones console camera gpu ssd ram carregador charger smartwatch'},
 {id:'entertainment',label:'Entretenimento',words:'cinema movie filme serie series streaming netflix show teatro theater concerto festival ingresso ingresso ticket evento entertainment'},
 {id:'education',label:'Educação',words:'livro livros book books curso course aula estudar estudo education faculdade workshop leitura ebook kindle certificacao'},
 {id:'wellness',label:'Bem-estar',words:'academia gym esporte sport treino massage massagem spa skincare autocuidado cuidado saude wellness fitness descanso descanso meditacao meditation relax'},
 {id:'fashion',label:'Moda e acessórios',words:'roupa roupas clothing camisa camiseta shirt tenis shoes sapato calca vestido dress bolsa bag perfume acessorios moda fashion'},
 {id:'travel',label:'Viagens e passeios',words:'viagem viagens travel trip passeio passeio praia beach hotel hospedagem passagem aeroporto flight turismo excursao camping'},
 {id:'home',label:'Casa e decoração',words:'casa home decor decoracao movel moveis sofa cadeira mesa planta plant luminaria organizacao tapete cozinha utensilios'},
 {id:'experiences',label:'Experiências',words:'experiencia experiences atividade activity encontro date passeio aventura adventure parque park lazer visita museum museu'},
 {id:'other',label:'Outros',words:''},
];
export const rewardCategory=id=>REWARD_CATEGORIES.find(c=>c.id===id)||REWARD_CATEGORIES.at(-1);
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function detectRewardCategory(name,desc='') {
  const tokens=fold(name+' '+desc).split(/[^a-z0-9]+/);
  const names=fold(name).split(/[^a-z0-9]+/);
  let best='other',score=0;
  for(const c of REWARD_CATEGORIES){const words=new Set(c.words.split(' ').filter(Boolean));const points=tokens.filter(w=>words.has(w)).length+names.filter(w=>words.has(w)).length;
    if(points>score){best=c.id;score=points;}}
  return best;
}
export const rewardCost=price=>Number.isFinite(price)&&price>0&&Number.isSafeInteger(Math.round(price*1000))?Math.max(1,Math.round(price*1000)):0;
export function parseRewardPrice(raw,unit='brl') {
  let value=String(raw??'').trim();
  if(unit==='duks'){
    if(!/^\d+$/.test(value))return null;
    const cost=Number(value);return Number.isSafeInteger(cost)&&cost>0&&rewardCost(cost/1000)===cost?cost/1000:null;
  }
  value=value.replace(/^R\$\s*/i,'').replace(/\s/g,'');
  // Accept localized thousands and common decimal formats, reject ambiguous junk.
  if(/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(value))value=value.replace(/\./g,'').replace(',','.');
  else if(/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(value))value=value.replace(/,/g,'');
  else if(/^\d+(?:[,.]\d{1,2})?$/.test(value))value=value.replace(',','.');
  else return null;
  const price=Number(value);return price>0&&rewardCost(price)?price:null;
}
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const validAt=v=>Number.isFinite(v)&&v>0?v:null;
export function normalizeReward(r) {
  if(!r||typeof r!=='object'||!clean(r.id,300)||!clean(r.name,300)||!rewardCost(r.price))return null;
  const name=clean(r.name,300),desc=clean(r.desc,1000);
  const category=REWARD_CATEGORIES.some(c=>c.id===r.category)?r.category:detectRewardCategory(name,desc);
  return {...r,id:clean(r.id,300),name,desc,category,price:r.price,priceUnit:r.priceUnit==='duks'||(r.priceUnit!=='brl'&&Math.abs(Math.round(r.price*100)-r.price*100)>0.00001)?'duks':'brl',redeemed:!!r.redeemed,redeemedAt:validAt(r.redeemedAt),redeemedCost:Number.isSafeInteger(r.redeemedCost)&&r.redeemedCost>0?r.redeemedCost:null};
}
export function saveReward(data,reward) {
  const normalized=normalizeReward(reward);
  if(!normalized)return data;
  const old=data.rewards.find(r=>r.id===normalized.id);
  if(old?.redeemed)return data;
  const next={...normalized,redeemed:false,redeemedAt:null,redeemedCost:null};
  return {...data,rewards:old?data.rewards.map(r=>r.id===next.id?next:r):[next,...data.rewards]};
}
export function getRewardList(rewards,{category='all',query='',sort='asc',status='available'}={}) {
 const q=fold(query).trim();
 return rewards.filter(r=>(status==='redeemed'?r.redeemed:!r.redeemed)&&(category==='all'||r.category===category)&&(!q||fold(r.name+' '+(r.desc||'')).includes(q)))
  .sort((a,b)=>sort==='newest'?(status==='redeemed'?(b.redeemedAt||0)-(a.redeemedAt||0):0):sort==='desc'?rewardCost(b.price)-rewardCost(a.price):rewardCost(a.price)-rewardCost(b.price));
}

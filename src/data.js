import { normalizeReward, rewardCost } from './shopRules.js';
import { completedOn, completionDates, recurringOccurrence, recurrenceStart, scheduleFields, validDay } from './schedule.js';
import { normalizeProjects, projectLink, normalizeAchievements } from './productivity.js';
import { reminderMode, reminderOffset, reminderUnit } from './reminderRules.js';
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const timeKey = (d = new Date()) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
export const validTime = (v) => typeof v === 'string' && /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(v) ? v : '';
export const deviceTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const validTimezone = (v) => {
  if (typeof v !== 'string' || !v) return '';
  try { new Intl.DateTimeFormat('en', { timeZone: v }); return v; } catch { return ''; }
};
export const isLate = (t, today, nowTime = '') => !t.repeat?.length && !t.done && !!t.deadline &&
  (t.deadline < today || (t.deadline === today && !!validTime(t.deadlineTime) && !!nowTime && t.deadlineTime < nowTime));
export const toDate = (key) => new Date(key + 'T12:00');
export const shift = (key, n) => { const d = toDate(key); d.setDate(d.getDate() + n); return dayKey(d); };
export const isDone = (t, today) => t.repeat?.length ? completedOn(t,today) : !!t.done;
export const isDue = (t, today) => !t.repeat?.length || recurringOccurrence(t,today);
export const isSubDone = (t, s, today) => (t.repeat?.length ? s.doneOn === today : !!s.doneOn);
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const DEFAULT_CATS = {
  trabalho: { label: 'Trabalho', duks: 600, words: 'trabalho reuniao relatorio cliente email projeto apresentacao deploy planilha proposta contrato sprint chefe chamado glpi work meeting report client project presentation spreadsheet proposal contract manager' },
  estudos: { label: 'Estudos', duks: 400, words: 'estudar estudo ler leitura curso aula prova revisar exercicio livro capitulo ingles faculdade artigo resumo tcc ctf portswigger study studying read reading course class exam review exercise book chapter college article' },
  pessoal: { label: 'Pessoal', duks: 150, words: 'academia treino correr mercado limpar lavar cozinhar medico dentista casa comprar pagar conta meditar arrumar cachorro farmacia caminhar gym workout run groceries clean wash cook doctor dentist home buy pay bill meditate tidy dog walk' },
};
export const PRIORITIES = ['Baixa', 'Média', 'Alta'];
export const PRIORITY_PERCENT = [90, 100, 120];
export const STREAK_DAYS = 7;
export const BONUS = 1.1;
export const EMPTY = { balance: 0, log: {}, tasks: [], rewards: [], cats: {}, history: [], taskOrder: {}, taskSort: 'auto', projects: [], achievements: {} };

export const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const allCats = (custom) => ({ ...DEFAULT_CATS, ...custom });
export const detect = (text, cats) => {
  const tokens = norm(text).split(/[^a-z]+/);
  return Object.keys(cats).filter((k) => norm(cats[k].words).split(/[^a-z]+/).some((w) => w && (tokens.includes(w) || tokens.includes(w + 's'))));
};
export const worth = (ids, cats) => Math.max(0, ...ids.map((k) => cats[k]?.duks ?? 0));
export const boost = (value, on) => (on ? Math.round(value * BONUS) : value);
// Apply both percentages to the category base, rounding only the final reward.
export const taskWorth = (ids, cats, priority = 1, bonus = false) =>
  Math.round(worth(ids, cats) * (PRIORITY_PERCENT[priority] ?? 100) * (bonus ? Math.round(BONUS * 100) : 100) / 10000);
// Older completed tasks keep the actual amount credited, not the new rate.
export const creditedWorth = (task, cats) => task.earned ?? worth(task.cats, cats);

export function streakOf(log, today) {
  let n = 0;
  for (let k = log[today] ? today : shift(today, -1); log[k]; k = shift(k, -1)) n++;
  return n;
}
export const bonusActive = (log, today) => streakOf({ ...log, [today]: (log[today] || 0) + 1 }, today) >= STREAK_DAYS;

const record = (history, amount, label) => (amount ? [{ id: uid(), at: Date.now(), amount, label }, ...history].slice(0, 200) : history);
export const move = (d, amount, label) => ({ ...d, balance: d.balance + amount, history: record(d.history, amount, label) });
export function redeemReward(d,id,at=Date.now()) {
  const r=d.rewards.find(x=>x.id===id);
  const cost=rewardCost(r?.price);
  if(!r||r.redeemed||!cost||d.balance<cost)return d;
  return {...move(d,-cost,'Resgate: '+r.name),rewards:d.rewards.map(x=>x.id===id?{...x,redeemed:true,redeemedAt:at,redeemedCost:cost}:x)};
}
const replace = (tasks, id, patch) => tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));

// Subtasks only affect the parent checklist, never its duks or completion.
export function changeSubtask(d, taskId, action, today) {
  const task = d.tasks.find((t) => t.id === taskId);
  if (!task || (task.repeat?.length && !isDue(task,today) && action.type==='toggle')) return d;
  const subs = task.subs ?? [];
  const title = typeof action.title === 'string' ? action.title.trim().slice(0, 300) : '';
  const current = subs.find((s) => s.id === action.id);
  let next;
  if (action.type === 'add' && action.id && !current && title) {
    next = [...subs, { id: action.id, title, doneOn: null }];
  } else if (current && action.type === 'rename' && title && title !== current.title) {
    next = subs.map((s) => s.id === action.id ? { ...s, title } : s);
  } else if (current && action.type === 'toggle') {
    next = subs.map((s) => s.id === action.id ? { ...s, doneOn: isSubDone(task, s, today) ? null : today } : s);
  } else if (current && action.type === 'remove') {
    next = subs.filter((s) => s.id !== action.id);
  } else return d;
  return { ...d, tasks: replace(d.tasks, taskId, { subs: next }) };
}

export function toggleTask(d, id, today) {
  const t = d.tasks.find((x) => x.id === id);
  if (!t || !isDue(t,today)) return d;
  const cats = allCats(d.cats);
  const log = { ...d.log };
  if (isDone(t, today)) {
    const day = t.repeat?.length ? today : t.doneOn;
    if (day) log[day] = Math.max(0, (log[day] || 0) - 1);
    const amount = creditedWorth(t, cats);
    const doneDates=t.repeat?.length?completionDates(t).filter(d=>d!==today):[];
    return move({ ...d, log, tasks: replace(d.tasks, id, { done: false, doneOn: doneDates.at(-1)||null, doneDates, earned: null, bonus: false }) }, -amount, 'Desmarcada: ' + t.title);
  }
  const bonus = bonusActive(log, today);
  log[today] = (log[today] || 0) + 1;
  const earned = taskWorth(t.cats, cats, t.priority, bonus);
  const doneDates=t.repeat?.length?[...new Set([...completionDates(t),today])].sort():[today];
  return move({ ...d, log, tasks: replace(d.tasks, id, { done: true, doneOn: today, doneDates, earned, bonus }) }, earned, (bonus ? 'Concluída com bônus: ' : 'Concluída: ') + t.title);
}

export function setTaskCats(d, id, ids, today) {
  const t = d.tasks.find((x) => x.id === id);
  if (!t || !ids.length) return d;
  if (!isDone(t, today)) return { ...d, tasks: replace(d.tasks, id, { cats: ids }) };
  const cats = allCats(d.cats);
  const before = creditedWorth(t, cats);
  const earned = taskWorth(ids, cats, t.priority, t.bonus);
  return move({ ...d, tasks: replace(d.tasks, id, { cats: ids, earned }) }, earned - before, 'Categoria ajustada: ' + t.title);
}

export function setTaskPriority(d, id, priority, today) {
  const t = d.tasks.find((x) => x.id === id);
  if (!t || ![0, 1, 2].includes(priority) || t.priority === priority) return d;
  if (!isDone(t, today)) return { ...d, tasks: replace(d.tasks, id, { priority }) };
  const cats = allCats(d.cats);
  const before = creditedWorth(t, cats);
  const earned = taskWorth(t.cats, cats, priority, t.bonus);
  return move({ ...d, tasks: replace(d.tasks, id, { priority, earned }) }, earned - before, 'Prioridade ajustada: ' + t.title);
}

export function removeCat(d, id) {
  const { [id]: _, ...cats } = d.cats;
  const tasks = d.tasks.map((t) => {
    if (!t.cats.includes(id)) return t;
    const left = t.cats.filter((k) => k !== id);
    const earned = t.done ? creditedWorth(t, allCats(d.cats)) : t.earned;
    return { ...t, earned, cats: left.length ? left : ['pessoal'] };
  });
  return { ...d, cats, tasks };
}

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v) => (typeof v === 'string' ? v : '');
const date = validDay;
const list = (v) => (Array.isArray(v) ? v.filter(isObj) : []);

export function normalize(d) {
  if (!isObj(d) || !Array.isArray(d.tasks) || !Array.isArray(d.rewards) || !Number.isFinite(d.balance)) return null;
  const custom = Object.fromEntries(Object.entries(isObj(d.cats) ? d.cats : {})
    .filter(([k, c]) => /^c[a-z0-9]+$/.test(k) && isObj(c) && str(c.label) && Number.isSafeInteger(c.duks) && c.duks >= 1)
    .map(([k, c]) => [k, { label: c.label, duks: Math.round(c.duks), words: str(c.words) }]));
  const cats = allCats(custom);
  const projects = normalizeProjects(d.projects);
  const tasks = list(d.tasks).filter((t) => str(t.id) && str(t.title)).map((t) => {
    const ids = Array.isArray(t.cats) ? t.cats.filter((k) => Object.hasOwn(cats, k)) : [];
    return {
      ...t,
      ...projectLink(t, projects),
      ...scheduleFields(t),
      cats: ids.length ? ids : ['pessoal'],
      repeat: Array.isArray(t.repeat) ? t.repeat.filter((n) => Number.isInteger(n) && n >= 0 && n <= 6) : [],
      subs: list(t.subs).filter((s) => str(s.id) && str(s.title)),
      priority: [0, 1, 2].includes(t.priority) ? t.priority : 1,
      deadline: date(t.deadline),
      deadlineTime: date(t.deadline) || t.repeat?.length ? validTime(t.deadlineTime) : '',
      remind: date(t.remind),
      remindTime: date(t.remind) ? validTime(t.remindTime) : '',
      reminderMode: reminderMode(t),
      reminderOffset: reminderOffset(t),
      reminderUnit: reminderUnit(t),
      remindTimezone: validTimezone(t.remindTimezone),
      desc: str(t.desc),
      earned: Number.isFinite(t.earned) ? t.earned : null,
    };
  });
  const taskIds = new Set(tasks.map((t) => t.id));
  return {
    balance: d.balance,
    projects, achievements: normalizeAchievements(d.achievements),
    log: Object.fromEntries(Object.entries(isObj(d.log) ? d.log : {}).filter(([k, n]) => date(k) && Number.isFinite(n))),
    tasks,
    taskSort: d.taskSort === 'manual' || (d.taskSort !== 'auto' && GROUPS.some((name) => Array.isArray(d.taskOrder?.[name]) && d.taskOrder[name].length)) ? 'manual' : 'auto',
    taskOrder: Object.fromEntries(GROUPS.flatMap((name) => {
      const ids = d.taskOrder?.[name];
      return Array.isArray(ids) ? [[name, [...new Set(ids.filter((id) => taskIds.has(id)))]]] : [];
    })),
    rewards: list(d.rewards).map(normalizeReward).filter(Boolean),
    cats: custom,
    history: list(d.history).filter((h) => str(h.id) && Number.isFinite(h.at) && Number.isFinite(h.amount) && typeof h.label === 'string').slice(0, 200),
  };
}

// próximo dia em que a tarefa acontece; '' = sem data
const dateOf = (t, today) => {
  if (!t.repeat?.length) return t.deadline || '';
  const start=recurrenceStart(t)>today?recurrenceStart(t):today;
  for (let i = 0; i < 7; i++) if (isDue(t, shift(start, i))) return shift(start, i);
  return '';
};

export const GROUPS = ['Atrasadas', 'Hoje', 'Esta semana', 'Próxima semana', 'Este mês', 'Próximo mês', 'Mais tarde', 'Sem data', 'Concluídas'];

// a semana começa no domingo
function groupOf(t, date, today, nowTime) {
  if (t.done) return 'Concluídas';
  if (!date) return 'Sem data';
  if (date < today || isLate(t, today, nowTime)) return 'Atrasadas';
  if (date === today) return 'Hoje';
  const saturday = shift(today, 6 - toDate(today).getDay());
  if (date <= saturday) return 'Esta semana';
  if (date <= shift(saturday, 7)) return 'Próxima semana';
  const month = (key) => toDate(key).getFullYear() * 12 + toDate(key).getMonth();
  const ahead = month(date) - month(today);
  return ahead === 0 ? 'Este mês' : ahead === 1 ? 'Próximo mês' : 'Mais tarde';
}

// Non-empty date groups, with manual order when available and date/priority as fallback.
export function groupTasks(list, today, taskOrder = {}, nowTime = '') {
  const rows = list.map((t) => ({ t, date: dateOf(t, today) }))
    .sort((a, b) => (a.date || '9999-99-99').localeCompare(b.date || '9999-99-99') ||
      (validTime(a.t.deadlineTime) || '24:00').localeCompare(validTime(b.t.deadlineTime) || '24:00') ||
      b.t.priority - a.t.priority);
  return GROUPS.map((name) => {
    const rank = new Map((taskOrder[name] ?? []).map((id, index) => [id, index]));
    const items = rows.filter((r) => groupOf(r.t, r.date, today, nowTime) === name).map((r) => r.t);
    items.sort((a, b) => (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity));
    return [name, items];
  })
    .filter(([, tasks]) => tasks.length);
}

// Reordering only changes the visual order in a date group, not task dates or rewards.
export function reorderTask(d, group, sourceId, targetId, position, today, nowTime = '') {
  if (sourceId === targetId || !['before', 'after'].includes(position)) return d;
  const list = d.tasks.map((t) => ({ ...t, done: isDone(t, today) }));
  const order = d.taskSort === 'auto' ? {} : d.taskOrder;
  const items = groupTasks(list, today, order, nowTime).find(([name]) => name === group)?.[1];
  if (!items) return d;
  const ids = items.map((t) => t.id);
  if (!ids.includes(sourceId) || !ids.includes(targetId)) return d;
  const next = ids.filter((id) => id !== sourceId);
  next.splice(next.indexOf(targetId) + (position === 'after' ? 1 : 0), 0, sourceId);
  if (next.every((id, i) => id === ids[i])) return d;
  return { ...d, taskSort: 'manual', taskOrder: { ...order, [group]: next } };
}

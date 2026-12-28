// Local calendar dates, independent of UTC offsets and the UI.
export const localDay = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export function validDay(value) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return '';
  const d=new Date(value+'T12:00:00');
  return Number.isFinite(+d)&&localDay(d)===value?value:'';
}
export function creationDay(task,fallback='') {
  const explicit=validDay(task.createdOn);
  if(explicit)return explicit;
  if(typeof task.createdAt==='string'&&Number.isFinite(Date.parse(task.createdAt)))return localDay(new Date(task.createdAt));
  // Toduks' legacy IDs encode Date.now() in the first eight base-36 characters.
  if(typeof task.id==='string'&&/^[a-z0-9]{13}$/.test(task.id)) {
    const stamp=parseInt(task.id.slice(0,8),36);
    if(stamp>=Date.UTC(2020,0,1)&&stamp<=Date.UTC(2100,0,1))return localDay(new Date(stamp));
  }
  // Imported tasks without a date: preserve the earliest dated evidence, otherwise
  // start at migration day instead of inventing occurrences in the past.
  const evidence=[task.doneOn,...(Array.isArray(task.doneDates)?task.doneDates:[]),...(Array.isArray(task.subs)?task.subs.map(s=>s?.doneOn):[])].map(validDay).filter(Boolean).sort();
  return evidence[0]||fallback;
}
export function recurrenceStart(task,fallback='') {
  const created=creationDay(task,fallback);
  const configured=validDay(task.repeatStart);
  return configured>created?configured:created;
}
export function completionDates(task) {
  return [...new Set([...(Array.isArray(task.doneDates)?task.doneDates:[]),task.doneOn].map(validDay).filter(Boolean))].sort();
}
export const completedOn=(task,date)=>completionDates(task).includes(date);
export function recurringOccurrence(task,date) {
  if(!validDay(date)||!task.repeat?.length)return false;
  const created=creationDay(task);
  if(created&&date<created)return false;
  if(completedOn(task,date))return true;
  const start=recurrenceStart(task);
  return (!start||date>=start)&&task.repeat.includes(new Date(date+'T12:00:00').getDay());
}
export function scheduleFields(task,today=localDay(new Date())) {
  const createdOn=creationDay(task,today);
  return {createdOn,repeatStart:task.repeat?.length?recurrenceStart({...task,createdOn},today):'',doneDates:completionDates(task).filter(d=>d>=createdOn)};
}
export const validNewDate=(value,today)=>!value||!!validDay(value)&&value>=today;

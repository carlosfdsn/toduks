import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { locale, t as tr } from './i18n.js';
import { reminderOccurrences, nativeReminderIds, REMINDER_DAYS, MAX_NATIVE_REMINDERS } from './reminderRules.js';

const CHANNEL = 'toduks-reminders';
const GRACE = 15 * 60_000;
const ENABLED_KEY = 'toduks:notifications-enabled';
const remembered = () => { try { return localStorage.getItem(ENABLED_KEY) === 'yes'; } catch { return false; } };
const remember = () => { try { localStorage.setItem(ENABLED_KEY, 'yes'); } catch {} };
export const nativeNotifications = () => Capacitor.isNativePlatform();
const supported = () => nativeNotifications() || (typeof Notification !== 'undefined' && window.isSecureContext);
const permission = async () => {
  if (!supported()) return 'unsupported';
  if (nativeNotifications()) return (await LocalNotifications.checkPermissions()).display;
  return Notification.permission;
};
const exactPermission = async () => Capacitor.getPlatform() === 'android'
  ? (await LocalNotifications.checkExactNotificationSetting()).exact_alarm : 'granted';

const textFor = event => {
  const due = event.due ? tr("Prazo") + ': ' + new Date(event.due).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' }) : tr("Hora de cuidar da sua tarefa!");
  const description = (event.task.desc || '').trim();
  return {
    title: event.task.title,
    body: due + (description ? '\n' + description.slice(0,180) : ''),
    largeBody: due + (description ? '\n\n' + description.slice(0,1000) : ''),
  };
};

let queue = Promise.resolve();
const serial = job => {
  const next = queue.then(job, job);
  queue = next.catch(() => {});
  return next;
};

export async function clearDeviceReminders() {
  if (!nativeNotifications()) return;
  return serial(async () => {
    await LocalNotifications.cancelAll();
    await LocalNotifications.removeAllDeliveredNotifications();
  }).catch(() => {});
}

async function reconcileNative(tasks, userId, alive) {
  const now = Date.now();
  const all = reminderOccurrences(tasks, now, now + REMINDER_DAYS * 86400000, { includeDistant: true });
  // Keep still-pending delayed Android alarms briefly; never schedule old alarms anew.
  const recent = reminderOccurrences(tasks, now - 86400000, now - 1);
  const events = nativeReminderIds([...recent, ...all.slice(0, MAX_NATIVE_REMINDERS)], userId);
  const desired = new Map(events.map(event => {
    const labels = textFor(event);
    const extra = { userId, taskId: event.task.id, key: event.key,
      signature: JSON.stringify([event.at, labels.title, labels.body, labels.largeBody]) };
    return [event.id, { id: event.id, ...labels, summaryText: 'Toduks', channelId: CHANNEL, extra,
      iconColor: '#F59E0B', smallIcon: 'ic_toduks_notification',
      schedule: { at: new Date(event.at), allowWhileIdle: true } }];
  }));
  if (!alive()) return false;
  if (Capacitor.getPlatform() === 'android') {
    await LocalNotifications.createChannel({ id: CHANNEL, name: tr("Lembretes de tarefas"),
      description: tr("Notificações dos seus prazos e tarefas."), importance: 4, visibility: 0, vibration: true, lights: true, lightColor: '#F59E0B' });
  }
  const { notifications } = await LocalNotifications.getPending();
  if (!alive()) return false;
  const pending = new Map(notifications.map(n => [n.id, n]));
  const stale = notifications.filter(n => !desired.has(n.id) || desired.get(n.id).extra.signature !== n.extra?.signature || n.extra?.userId !== userId);
  if (stale.length) await LocalNotifications.cancel({ notifications: stale.map(({id})=>({id})) });
  if (!alive()) return false;
  const changed = [...desired.values()].filter(n => +n.schedule.at > Date.now() && (!pending.has(n.id) || pending.get(n.id).extra?.signature !== n.extra.signature || pending.get(n.id).extra?.userId !== userId));
  if (changed.length) await LocalNotifications.schedule({ notifications: changed });
  return all.length > MAX_NATIVE_REMINDERS;
}

const inMemory = new Map();
function sentMap(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') || inMemory.get(key) || {}; } catch { return inMemory.get(key) || {}; }
}
function markSent(key, sent) {
  inMemory.set(key, sent);
  try { localStorage.setItem(key, JSON.stringify(sent)); } catch {}
}
async function showWeb(event, userId, open) {
  const labels = textFor(event);
  const options = { body: labels.body, icon: '/icon-192.png', badge: '/icon-192.png',
    tag: 'toduks:' + userId + ':' + event.key, data: { userId, taskId: event.task.id } };
  // Desktop browsers display an OS notification even when a different tab is selected.
  try {
    const notification = new Notification('Toduks · ' + labels.title, options);
    notification.onclick = () => { window.focus(); open(event.task.id); notification.close(); };
    return;
  } catch (error) {
    // Installed mobile web apps require a service worker to show notifications.
    const registration = await navigator.serviceWorker?.getRegistration();
    if (!registration) throw error;
    await registration.showNotification('Toduks · ' + labels.title, options);
  }
}

export function useTaskNotifications(tasks, userId, language, openTask) {
  const [status, setStatus] = useState('loading');
  const [exact, setExact] = useState('granted');
  const [failed, setFailed] = useState(false);
  const [limited, setLimited] = useState(false);
  const [revision, setRevision] = useState(0);
  const open = useRef(openTask); open.current = openTask;
  const restored = useRef(false);
  const signature = JSON.stringify(tasks.map(t => [t.id,t.title,t.desc,t.done,t.doneOn,t.doneDates,t.createdOn,t.repeatStart,t.repeat,t.deadline,t.deadlineTime,t.remind,t.remindTime,t.reminderMode,t.reminderOffset,t.reminderUnit]));
  useEffect(() => {
    let alive = true, busy = false;
    const refresh = async () => {
      if (busy || !alive) return;
      busy = true;
      try {
        let p = await permission();
        if (nativeNotifications() && p === 'prompt' && remembered() && !restored.current) {
          restored.current = true;
          p = (await LocalNotifications.requestPermissions()).display;
        }
        if (!alive) return;
        if (p === 'granted') remember();
        setStatus(p);
        if (p !== 'granted') return;
        if (nativeNotifications()) {
          const precision = await exactPermission();
          if (!alive) return;
          setExact(precision);
          const capped = await serial(() => reconcileNative(tasks,userId,()=>alive));
          if (alive) { setLimited(capped); setFailed(false); }
        } else {
          const tick = async () => {
            if (!alive) return;
            const now = Date.now(), key = 'toduks:notifications:' + userId;
            const sent = sentMap(key);
            for (const [id, stamp] of Object.entries(sent)) if (stamp < now - 7*86400000) delete sent[id];
            for (const event of reminderOccurrences(tasks,now-GRACE,now)) {
              if (!alive || sent[event.key]) continue;
              await showWeb(event,userId,id=>open.current(id));
              sent[event.key] = now;
              markSent(key,sent);
            }
          };
          if (navigator.locks) await navigator.locks.request('toduks-reminders:' + userId, tick);
          else await tick();
          if (alive) setFailed(false);
        }
      } catch { if (alive) setFailed(true); }
      finally { busy = false; }
    };
    refresh();
    const timer = setInterval(refresh, nativeNotifications() ? 60_000 : 5_000);
    const visible = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange',visible);
    window.addEventListener('focus',refresh);
    return () => { alive=false; clearInterval(timer); document.removeEventListener('visibilitychange',visible); window.removeEventListener('focus',refresh); };
  }, [signature,userId,language,revision]);

  useEffect(() => {
    let alive=true, handle;
    const receive = data => {
      if (alive && data?.userId === userId && data.taskId) open.current(data.taskId);
    };
    if (nativeNotifications()) LocalNotifications.addListener('localNotificationActionPerformed', e=>receive(e.notification.extra))
      .then(h=>{if(alive)handle=h;else h.remove();}).catch(()=>{});
    const message = e=>{if(e.data?.type==='TODUKS_OPEN_TASK') receive(e.data);};
    navigator.serviceWorker?.addEventListener('message',message);
    return ()=>{alive=false;handle?.remove();navigator.serviceWorker?.removeEventListener('message',message);};
  },[userId]);

  const enable = async () => {
    try {
      if (!supported()) { setStatus('unsupported'); return; }
      const p = nativeNotifications() ? (await LocalNotifications.requestPermissions()).display : await Notification.requestPermission();
      if (p === 'granted') remember();
      setStatus(p); setRevision(v=>v+1);
    } catch { setFailed(true); }
  };
  const enableExact = async () => {
    try { await LocalNotifications.changeExactNotificationSetting(); setRevision(v=>v+1); }
    catch { setFailed(true); }
  };
  return { status, exact, failed, limited, native: nativeNotifications(), enable, enableExact };
}

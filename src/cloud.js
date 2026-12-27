import { useState, useEffect } from 'react';
import { supabase } from './supabase.js';

const EMPTY = { balance: 0, log: {}, tasks: [], rewards: [] };
const valid = (d) => d && Array.isArray(d.tasks) && Array.isArray(d.rewards) && Number.isFinite(d.balance);
const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const readData = (k) => { try { const d = JSON.parse(read(k)); return valid(d) ? d : null; } catch { return null; } };

export function useInitialData(key, userId) {
  const [state, setState] = useState({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    setState({});
    (async () => {
      const local = readData(key);
      const { data: row, error } = await supabase.from('toduks_data').select('data').eq('user_id', userId).maybeSingle();
      if (!alive) return;
      if (error) return setState(local ? { data: local, pending: read(key + ':dirty') === '1' } : { error: true });
      const remote = valid(row?.data) ? row.data : null;
      if (local && (!remote || read(key + ':dirty') === '1')) return setState({ data: local, pending: true });
      write(key + ':dirty', null);
      setState({ data: remote ?? EMPTY, pending: false });
    })();
    return () => { alive = false; };
  }, [key, userId, attempt]);
  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

export function useCloudSave(key, userId, data, initial) {
  const [failed, setFailed] = useState(false);
  const { data: first, pending } = initial;
  useEffect(() => {
    const json = JSON.stringify(data);
    write(key, json);
    if (data === first && !pending) return;
    write(key + ':dirty', '1');
    let timer, alive = true;
    const save = async () => {
      const { error } = await supabase.from('toduks_data').upsert({ user_id: userId, data, updated_at: new Date().toISOString() });
      if (!error && read(key) === json) write(key + ':dirty', null);
      if (!alive) return;
      setFailed(!!error);
      if (error) timer = setTimeout(save, 30000);
    };
    timer = setTimeout(save, 800);
    return () => { alive = false; clearTimeout(timer); };
  }, [data, key, userId, first, pending]);
  return failed;
}

import { setLanguage } from './i18n.js';

const KEY = 'toduks:prefs';
export const DEFAULTS = { language: 'pt', theme: 'system', accent: 'amber', large: false, motion: true, confetti: true, sound: true, volume: 70, confirmDelete: false, priority: 1, streak: true };
export const ACCENTS = { amber: ['Âmbar', '#D97706'], blue: ['Azul', '#3B82F6'], green: ['Verde', '#10B981'], purple: ['Roxo', '#8B5CF6'], pink: ['Rosa', '#EC4899'] };

export function loadPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) return { ...DEFAULTS, ...saved };
    return { ...DEFAULTS, theme: localStorage.getItem('toduks:theme') || 'system', sound: localStorage.getItem('toduks:mute') !== '1' };
  } catch {
    return DEFAULTS;
  }
}

export const savePrefs = (prefs) => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch {} };
export const isDark = (theme) => (theme === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches : theme === 'dark');

export function applyAppearance(prefs) {
  const root = document.documentElement;
  setLanguage(prefs.language);
  const dark = isDark(prefs.theme);
  root.classList.toggle('dark', dark);
  root.dataset.accent = prefs.accent;
  root.toggleAttribute('data-large', prefs.large);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#111113' : '#FAF9F5');
}

import { t as tr } from './i18n.js';
import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { Capacitor } from '@capacitor/core';

let pendingInstall = null;
let installedByEvent = false;
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  pendingInstall = event;
  notify();
});
window.addEventListener('appinstalled', () => {
  pendingInstall = null;
  installedByEvent = true;
  notify();
});

const isInstalled = () => Capacitor.isNativePlatform() || installedByEvent || window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isDesktop = () => !/Android|iPad|iPhone|iPod/.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const desktopInstallDeadline = Date.now() + 15000;

function instructions() {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) return tr("Abra esta página no Safari. Toque em Compartilhar, depois em Adicionar à Tela de Início e confirme.");
  if (/Android/.test(navigator.userAgent)) return tr("Abra esta página no Chrome. Toque no menu ⋮ e escolha Instalar app ou Adicionar à tela inicial.");
  return tr("No Chrome, abra o menu ⋮ e escolha Instalar página como app. No Edge, use o menu ⋯ > Aplicativos > Instalar este site como aplicativo.");
}

export default function Install({ className = '' }) {
  const [installed, setInstalled] = useState(isInstalled);
  const [help, setHelp] = useState(false);
  const [visible, setVisible] = useState(() => !isDesktop() || Date.now() < desktopInstallDeadline);

  useEffect(() => {
    const media = window.matchMedia('(display-mode: standalone)');
    const update = () => setInstalled(isInstalled());
    listeners.add(update);
    media.addEventListener('change', update);
    return () => {
      listeners.delete(update);
      media.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!isDesktop()) return;
    const timer = window.setTimeout(() => setVisible(false), Math.max(0, desktopInstallDeadline - Date.now()));
    return () => window.clearTimeout(timer);
  }, []);

  if (installed || (!visible && !help)) return null;

  const install = async () => {
    if (!pendingInstall) return setHelp(true);
    const prompt = pendingInstall;
    pendingInstall = null;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
    } catch {
      setHelp(true);
    }
  };

  return <div className={className}>
    {visible && <button type="button" onClick={install} className="inline-flex items-center justify-center gap-2 rounded-xl border border-amb px-4 py-2 text-sm font-semibold text-amb hover:bg-card">
      <Download size={16} /> {tr("Instalar Toduks")}
    </button>}
    {help && <div className="mt-2 rounded-xl border border-line bg-card p-3 text-sm text-fg" role="status">
      <button type="button" onClick={() => setHelp(false)} aria-label={tr("Fechar instruções de instalação")} className="float-right ml-2 text-mute hover:text-fg"><X size={16} /></button>
      {instructions()}
    </div>}
  </div>;
}

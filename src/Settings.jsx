import { t as tr, translatedCategory } from './i18n.js';
import { useState } from 'react';
import { User, Palette, SlidersHorizontal, Tag, Database, Info, Sun, Moon, Monitor, Check } from 'lucide-react';
import { dayKey, normalize, removeCat, uid, DEFAULT_CATS, EMPTY, PRIORITIES } from './data.js';
import { ACCENTS, DEFAULTS } from './prefs.js';
import { box, textField, primary, secondary, danger, Del, Panel, Toggle, Duk } from './ui.jsx';
import Profile from './Profile.jsx';

const SECTIONS = [['perfil', 'Perfil', User], ['aparencia', 'Aparência', Palette], ['preferencias', 'Preferências', SlidersHorizontal], ['categorias', 'Categorias', Tag], ['dados', 'Dados', Database], ['sobre', 'Sobre', Info]];
const THEMES = [['light', 'Claro', Sun], ['dark', 'Escuro', Moon], ['system', 'Sistema', Monitor]];
const option = (on) => 'rounded-xl border p-3 flex flex-col items-center gap-1.5 text-sm ' + (on ? 'border-amb font-semibold' : 'border-line text-mute hover:text-fg');

function Appearance({ prefs, setPref }) {
  return (
    <>
      <Panel title={tr("Tema")}>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={tr("Tema")}>
          {THEMES.map(([id, label, Icon]) => (
            <button type="button" role="radio" aria-checked={prefs.theme === id} key={id} onClick={(e) => setPref('theme', id, e)} className={option(prefs.theme === id)}><Icon size={20} />{tr(label)}</button>
          ))}
        </div>
      </Panel>
      <Panel title={tr("Cor de destaque")}>
        <div className="flex flex-wrap gap-3" role="radiogroup" aria-label={tr("Cor de destaque")}>
          {Object.entries(ACCENTS).map(([id, [label, color]]) => (
            <button type="button" role="radio" aria-checked={prefs.accent === id} aria-label={tr(label)} title={tr(label)} key={id} onClick={() => setPref('accent', id)}
              className={'w-10 h-10 rounded-full grid place-items-center text-[#111113] ' + (prefs.accent === id ? 'ring-2 ring-offset-2 ring-fg ring-offset-[var(--card)]' : '')} style={{ background: color }}>
              {prefs.accent === id && <Check size={18} />}
            </button>
          ))}
        </div>
      </Panel>
      <Panel title={tr("Leitura e movimento")}>
        <Toggle label={tr("Texto maior")} checked={prefs.large} onChange={(v) => setPref('large', v)} />
        <Toggle label={tr("Animações")} checked={prefs.motion} onChange={(v) => setPref('motion', v)} />
        <Toggle label={tr("Confete")} description={tr("Ao concluir tarefas e resgatar recompensas")} checked={prefs.confetti} onChange={(v) => setPref('confetti', v)} />
      </Panel>
    </>
  );
}

function Preferences({ prefs, setPref }) {
  return (
    <>
      <Panel title={tr('Idioma')}>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={tr('Idioma')}>
          {[["pt", "PT · Português"], ["en", "EN · English"]].map(([code, label]) => (
            <button type="button" role="radio" aria-checked={prefs.language === code} key={code} onClick={() => setPref('language', code)} className={option(prefs.language === code)}>{label}</button>
          ))}
        </div>
      </Panel>
      <Panel title={tr("Som")}>
        <Toggle label={tr("Efeitos sonoros")} checked={prefs.sound} onChange={(v) => setPref('sound', v)} />
        <label className={'flex items-center gap-3 text-sm ' + (prefs.sound ? '' : 'opacity-40')}>{tr("Volume")}
          <input type="range" min={0} max={100} step={5} value={prefs.volume} disabled={!prefs.sound} onChange={(e) => setPref('volume', Number(e.target.value))} className="flex-1 accent-amb" />
          <span className="font-mono w-10 text-right">{prefs.volume}%</span>
        </label>
      </Panel>
      <Panel title={tr("Tarefas")}>
        <label className="block text-sm">{tr("Prioridade padrão")}
          <select value={prefs.priority} onChange={(e) => setPref('priority', Number(e.target.value))} className={textField + ' mt-1'}>
            {PRIORITIES.map((p, i) => <option key={p} value={i}>{tr(p)}</option>)}
          </select>
        </label>
        <Toggle label={tr("Confirmar antes de remover")} description={tr("Tarefas e recompensas")} checked={prefs.confirmDelete} onChange={(v) => setPref('confirmDelete', v)} />
        <Toggle label={tr("Mostrar mapa de sequência")} checked={prefs.streak} onChange={(v) => setPref('streak', v)} />
      </Panel>
      <button type="button" onClick={() => Object.entries(DEFAULTS).forEach(([k, v]) => setPref(k, v))} className={secondary}>{tr("Restaurar preferências padrão")}</button>
      <p className="text-xs text-mute">{tr("Aparência e preferências valem só neste aparelho.")}</p>
    </>
  );
}

function Categories({ data, setData }) {
  const [label, setLabel] = useState('');
  const [duks, setDuks] = useState('');
  const [words, setWords] = useState('');
  const value = Number(duks);
  const ok = label.trim() && Number.isSafeInteger(value) && value >= 1;

  const add = (e) => {
    e.preventDefault();
    if (!ok) return;
    setData((d) => ({ ...d, cats: { ...d.cats, ['c' + uid()]: { label: label.trim(), duks: value, words: words.trim() } } }));
    setLabel('');
    setDuks('');
    setWords('');
  };
  return (
    <>
      <ul className="space-y-2">
        {Object.entries({ ...DEFAULT_CATS, ...data.cats }).map(([k, c]) => (
          <li key={k} className={box + ' flex items-center gap-3 px-4 py-2'}>
            <span className="flex-1 min-w-0 break-words">{translatedCategory(k, c)}</span>
            <span className="font-mono text-sm text-amb">+{c.duks} <Duk /></span>
            {data.cats[k] ? <Del name={c.label} onClick={() => setData((d) => removeCat(d, k))} /> : <span className="text-xs text-mute">{tr("padrão")}</span>}
          </li>
        ))}
      </ul>
      <Panel title={tr("Nova categoria")}>
        <form onSubmit={add} className="space-y-2">
          <div className="grid grid-cols-[1fr_6rem] gap-2">
            <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={30} placeholder={tr("Nome")} aria-label={tr("Nome da categoria")} className={textField} />
            <input type="number" min={1} step={1} value={duks} onChange={(e) => setDuks(e.target.value)} placeholder="Duks" aria-label={tr("Valor em duks")} className={textField} />
          </div>
          <input value={words} onChange={(e) => setWords(e.target.value)} maxLength={300} placeholder={tr("Palavras-chave separadas por espaço")} aria-label={tr("Palavras-chave")} className={textField} />
          <button disabled={!ok} className={primary + ' px-4 py-2 text-sm'}>{tr("Criar categoria")}</button>
        </form>
      </Panel>
    </>
  );
}

function DataSection({ data, setData }) {
  const [msg, setMsg] = useState('');

  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `toduks-backup-${dayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importData = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let next = null;
    try { if (file.size < 2_000_000) next = normalize(JSON.parse(await file.text())); } catch {}
    if (!next) return setMsg(tr("Arquivo inválido."));
    if (!confirm(tr("Substituir todos os dados atuais pelos do arquivo?"))) return;
    setData(next);
    setMsg(tr("Dados importados."));
  };

  const reset = () => {
    if (!confirm(tr("Apagar tarefas, recompensas, saldo, sequência e histórico? As categorias ficam."))) return;
    setData((d) => ({ ...EMPTY, cats: d.cats }));
    setMsg(tr("Progresso zerado."));
  };

  return (
    <>
      <Panel title={tr("Backup")} description={tr("O arquivo leva tarefas, recompensas, saldo, categorias e histórico.")}>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={exportData} className={primary + ' px-4 py-2 text-sm'}>{tr("Exportar JSON")}</button>
          <label className={secondary + ' cursor-pointer focus-within:!border-amb'}>{tr("Importar JSON")}
            <input type="file" accept="application/json,.json" onChange={importData} className="sr-only" />
          </label>
        </div>
      </Panel>
      <Panel title={tr("Zerar progresso")} description={tr("Não dá para desfazer. Exporte um backup antes.")}>
        <button type="button" onClick={reset} className={danger}>{tr("Zerar tudo")}</button>
      </Panel>
      {msg && <p role="status" className="text-sm text-amb">{msg}</p>}
    </>
  );
}

export default function Settings({ data, setData, prefs, setPref, account, onTour }) {
  const [section, setSection] = useState('perfil');
  return (
    <section className="space-y-4 min-w-0">
      <h2 className="font-display text-xl font-bold">{tr("Configurações")}</h2>
      <div className="grid gap-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-start">
        <nav aria-label={tr("Seções das configurações")} className="grid grid-cols-3 gap-1 sm:grid-cols-1 sm:sticky sm:top-4">
          {SECTIONS.map(([id, label, Icon]) => (
            <button type="button" key={id} onClick={() => setSection(id)} aria-current={section === id ? 'page' : undefined}
              className={'flex flex-col sm:flex-row items-center gap-1 sm:gap-2 rounded-lg px-2 sm:px-3 py-2 text-xs sm:text-sm ' + (section === id ? 'bg-line font-semibold' : 'text-mute hover:text-fg')}>
              <Icon size={16} />{tr(label)}
            </button>
          ))}
        </nav>
        <div className="space-y-4 min-w-0">
          {section === 'perfil' && <Profile {...account} />}
          {section === 'aparencia' && <Appearance prefs={prefs} setPref={setPref} />}
          {section === 'preferencias' && <Preferences prefs={prefs} setPref={setPref} />}
          {section === 'categorias' && <Categories data={data} setData={setData} />}
          {section === 'dados' && <DataSection data={data} setData={setData} />}
          {section === 'sobre' && <Panel title="Toduks" description={tr("To-Do gamificado: concluir tarefas rende duks, que viram recompensas.")}>
            <p className="text-sm">{tr("R$ 1,00 = 1.000")} <Duk />{tr(". A partir do 7º dia seguido, cada tarefa vale 10% a mais.")}</p>
            <div><button type="button" onClick={onTour} className={secondary}>{tr("Rever tour")}</button></div>
            <a href="https://github.com/carlosfdsn/toduks" target="_blank" rel="noreferrer" className="text-sm text-amb underline underline-offset-4">{tr("Código no GitHub")}</a>
            <a href="/legal.html" className="text-sm text-amb underline underline-offset-4">Privacidade, cookies, termos e direitos autorais</a>
          </Panel>}
        </div>
      </div>
    </section>
  );
}

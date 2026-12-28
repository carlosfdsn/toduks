import { useState } from 'react';
import { dayKey, normalize, removeCat, uid, DEFAULT_CATS } from './data.js';
import { box, field, primary, Del } from './ui.jsx';

export default function Settings({ data, setData }) {
  const [label, setLabel] = useState('');
  const [duks, setDuks] = useState('');
  const [words, setWords] = useState('');
  const [msg, setMsg] = useState('');
  const value = Number(duks);
  const ok = label.trim() && Number.isInteger(value) && value >= 1 && value <= 1000;

  const add = (e) => {
    e.preventDefault();
    if (!ok) return;
    setData((d) => ({ ...d, cats: { ...d.cats, ['c' + uid()]: { label: label.trim(), duks: value, words: words.trim() } } }));
    setLabel('');
    setDuks('');
    setWords('');
  };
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
    if (!next) return setMsg('Arquivo inválido.');
    if (!confirm('Substituir todos os dados atuais pelos do arquivo?')) return;
    setData(next);
    setMsg('Dados importados.');
  };

  return (
    <section className="space-y-4 min-w-0">
      <h2 className="font-display text-xl font-bold">Categorias</h2>
      <ul className="space-y-2">
        {Object.entries({ ...DEFAULT_CATS, ...data.cats }).map(([k, c]) => (
          <li key={k} className={box + ' flex items-center gap-3 px-4 py-2'}>
            <span className="flex-1 break-words">{c.label}</span>
            <span className="font-mono text-sm text-amb">+{c.duks}</span>
            {data.cats[k] ? <Del name={c.label} onClick={() => setData((d) => removeCat(d, k))} /> : <span className="text-xs text-mute">padrão</span>}
          </li>
        ))}
      </ul>
      <form onSubmit={add} className={box + ' p-4 space-y-2'}>
        <div className="flex gap-2">
          <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={30} placeholder="Nome" aria-label="Nome da categoria" className={field + ' flex-1 min-w-0'} />
          <input type="number" min={1} max={1000} value={duks} onChange={(e) => setDuks(e.target.value)} placeholder="Duks" aria-label="Valor em duks" className={field + ' w-24'} />
        </div>
        <input value={words} onChange={(e) => setWords(e.target.value)} maxLength={300} placeholder="Palavras-chave separadas por espaço" aria-label="Palavras-chave" className={field + ' w-full'} />
        <button disabled={!ok} className={primary + ' px-4 py-1.5 text-sm'}>Criar categoria</button>
      </form>
      <h2 className="font-display text-xl font-bold pt-2">Backup</h2>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={exportData} className={primary + ' px-4 py-1.5 text-sm'}>Exportar JSON</button>
        <label className={box + ' px-4 py-1.5 text-sm cursor-pointer focus-within:!border-amb'}>Importar JSON
          <input type="file" accept="application/json,.json" onChange={importData} className="sr-only" />
        </label>
      </div>
      {msg && <p role="status" className="text-sm text-amb">{msg}</p>}
    </section>
  );
}

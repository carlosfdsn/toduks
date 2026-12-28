import { t as tr, locale, historyLabel } from './i18n.js';
import { box, num, Duk, danger } from './ui.jsx';

export default function History({ history, onClear }) {
  const clear = () => {
    if (confirm(tr("Apagar todo o histórico? O saldo não muda, e não dá para desfazer."))) onClear();
  };
  return (
    <section className="space-y-4 min-w-0">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold">{tr("Histórico de duks")}</h2>
        {history.length > 0 && <button type="button" onClick={clear} className={danger + ' shrink-0'}>{tr("Apagar histórico")}</button>}
      </div>
      <ul className="space-y-2">
        {history.map((h) => (
          <li key={h.id} className={box + ' flex items-center gap-3 px-4 py-3'}>
            <div className="flex-1 min-w-0">
              <p className="break-words">{historyLabel(h.label)}</p>
              <p className="text-xs text-mute">{new Date(h.at).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' })}</p>
            </div>
            <span className={'font-mono text-sm ' + (h.amount > 0 ? 'text-amb' : 'text-mute')}>{h.amount > 0 ? '+' : ''}{num(h.amount)} <Duk /></span>
          </li>
        ))}
        {!history.length && <li className="text-sm text-mute py-6 text-center">{tr("Nenhuma movimentação ainda.")}</li>}
      </ul>
    </section>
  );
}

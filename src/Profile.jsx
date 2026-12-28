import { t as tr, locale } from './i18n.js';
import { useState, useEffect } from 'react';
import { supabase } from './supabase.js';
import { Panel, textField, primary, secondary, danger } from './ui.jsx';

const ERRORS = {
  invalid_credentials: 'Senha atual incorreta.',
  same_password: 'Use uma senha diferente da atual.',
  weak_password: 'Senha fraca. Use uma senha mais longa.',
  email_exists: 'Esse e-mail já está em uso.',
  over_email_send_rate_limit: 'Muitos e-mails enviados. Tente mais tarde.',
};
const explain = (error) => tr(ERRORS[error.code] ?? 'Não foi possível continuar. Verifique a conexão e tente novamente.');

function useAction() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const run = (action) => async (e) => {
    e?.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      setMsg((await action()) ?? '');
    } catch (error) {
      setMsg(explain(error));
    }
    setBusy(false);
  };
  const status = msg && <p role="status" className="text-sm text-amb">{msg}</p>;
  return { busy, run, status };
}

const check = ({ data, error }) => { if (error) throw error; return data; };

export default function Profile({ userId, storageKey, hasReminders, unsaved, onLogout }) {
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const profile = useAction();
  const mail = useAction();
  const pass = useAction();
  const session = useAction();
  const removal = useAction();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setName(data.session?.user.user_metadata?.name ?? '');
    });
  }, []);

  const verify = async (password) => check(await supabase.auth.signInWithPassword({ email: user.email, password }));

  const saveName = profile.run(async () => {
    setUser(check(await supabase.auth.updateUser({ data: { name: name.trim() } })).user);
    return tr("Nome salvo.");
  });
  const saveEmail = mail.run(async () => {
    await verify(emailPassword);
    check(await supabase.auth.updateUser({ email }, { emailRedirectTo: location.origin }));
    setEmail('');
    setEmailPassword('');
    return tr("Pedido enviado. Confira o e-mail atual e o novo para confirmar.");
  });
  const savePassword = pass.run(async () => {
    if (next !== repeat) return tr("As senhas não são iguais.");
    await verify(current);
    check(await supabase.auth.updateUser({ password: next }));
    setCurrent('');
    setNext('');
    setRepeat('');
    return tr("Senha alterada.");
  });
  const signOutOthers = session.run(async () => {
    check(await supabase.auth.signOut({ scope: 'others' }));
    return tr("Sessões dos outros aparelhos encerradas.");
  });
  const logout = () => {
    if (!unsaved || confirm(tr("Há dados ainda não sincronizados neste navegador. Sair mesmo assim?"))) onLogout();
  };
  const deleteAccount = removal.run(async () => {
    const { session: fresh } = await verify(deletePassword);
    const cleared = await fetch('/api/reminders', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + fresh.access_token }, body: '[]' })
      .then((r) => r.ok, () => false);
    if (!cleared && hasReminders && !confirm(tr("O servidor de e-mail não respondeu, então lembretes já agendados nele podem continuar saindo. Excluir a conta mesmo assim?"))) return;
    const { error } = await supabase.rpc('delete_own_account');
    if (error?.code === 'PGRST202') return tr("Falta configurar: rode supabase-account.sql no SQL Editor.");
    if (error) throw error;
    try {
      [storageKey, storageKey + ':dirty', 'toduks:user'].forEach((k) => localStorage.removeItem(k));
    } catch {}
    await supabase.auth.signOut({ scope: 'local' });
  });

  if (!user) return <Panel title={tr("Perfil")} description={tr("Conecte-se à internet para gerenciar sua conta.")}><button type="button" onClick={logout} className={secondary}>{tr("Sair")}</button></Panel>;

  return (
    <>
      <div className="flex items-center gap-3">
        <span className="w-12 h-12 shrink-0 rounded-full bg-amb text-[#111113] grid place-items-center font-display text-xl font-bold uppercase">{(user.user_metadata?.name || user.email || userId)[0]}</span>
        <div className="min-w-0">
          <p className="font-medium truncate">{user.user_metadata?.name || tr("Sem nome")}</p>
          <p className="text-sm text-mute truncate">{user.email}</p>
          {user.created_at && <p className="text-xs text-mute">{tr("Conta criada em")} {new Date(user.created_at).toLocaleDateString(locale())}</p>}
        </div>
      </div>

      <Panel title={tr("Nome de exibição")}>
        <form onSubmit={saveName} className="flex gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label={tr("Nome de exibição")} autoComplete="name" className={textField} />
          <button disabled={profile.busy} className={primary + ' px-4 text-sm'}>{tr("Salvar")}</button>
        </form>
        {profile.status}
      </Panel>

      <Panel title={tr("Alterar e-mail")} description={tr("Os lembretes vão para o e-mail da conta.")}>
        <form onSubmit={saveEmail} className="space-y-2">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={tr("Novo e-mail")} aria-label={tr("Novo e-mail")} autoComplete="email" className={textField} />
          <input type="password" required value={emailPassword} onChange={(e) => setEmailPassword(e.target.value)} placeholder={tr("Senha atual")} aria-label={tr("Senha atual para trocar e-mail")} autoComplete="current-password" className={textField} />
          <button disabled={mail.busy} className={secondary}>{tr("Alterar e-mail")}</button>
        </form>
        {mail.status}
      </Panel>

      <Panel title={tr("Alterar senha")}>
        <form onSubmit={savePassword} className="space-y-2">
          <input type="password" required value={current} onChange={(e) => setCurrent(e.target.value)} placeholder={tr("Senha atual")} aria-label={tr("Senha atual")} autoComplete="current-password" className={textField} />
          <input type="password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} placeholder={tr("Nova senha (mínimo 8)")} aria-label={tr("Nova senha")} autoComplete="new-password" className={textField} />
          <input type="password" required minLength={8} value={repeat} onChange={(e) => setRepeat(e.target.value)} placeholder={tr("Repita a nova senha")} aria-label={tr("Repita a nova senha")} autoComplete="new-password" className={textField} />
          <button disabled={pass.busy} className={secondary}>{tr("Alterar senha")}</button>
        </form>
        {pass.status}
      </Panel>

      <Panel title={tr("Sessões")}>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={logout} className={secondary}>{tr("Sair deste aparelho")}</button>
          <button type="button" onClick={signOutOthers} disabled={session.busy} className={secondary}>{tr("Sair dos outros aparelhos")}</button>
        </div>
        {session.status}
      </Panel>

      <Panel title={tr("Excluir conta")} description={tr("Apaga a conta e todos os dados. Não dá para desfazer.")}>
        <form onSubmit={deleteAccount} className="space-y-2">
          <input type="password" required value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} placeholder={tr("Senha atual")} aria-label={tr("Senha atual para excluir")} autoComplete="current-password" className={textField} />
          <input value={confirmation} onChange={(e) => setConfirmation(e.target.value)} placeholder={tr("Digite EXCLUIR")} aria-label={tr("Digite EXCLUIR")} className={textField} />
          <button disabled={removal.busy || confirmation !== 'EXCLUIR'} className={danger}>{tr("Excluir minha conta")}</button>
        </form>
        {removal.status}
      </Panel>
    </>
  );
}

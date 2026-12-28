import { useState, useEffect } from 'react';
import { supabase } from './supabase.js';
import App from './App.jsx';

const ERRORS = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail antes de entrar.',
  weak_password: 'Senha fraca. Use uma senha mais longa.',
  same_password: 'Use uma senha diferente da atual.',
  over_email_send_rate_limit: 'Muitos e-mails enviados. Tente mais tarde.',
};

function useStoredTheme() {
  useEffect(() => {
    let theme;
    try { theme = localStorage.getItem('toduks:theme'); } catch {}
    document.documentElement.classList.toggle('dark', theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  }, []);
}

const field = 'w-full bg-bg border border-line rounded-lg px-3 py-2.5';

function NewPassword({ onDone }) {
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setMsg(ERRORS[error.code] ?? 'Não foi possível continuar. Tente novamente.');
    else onDone();
  };

  return (
    <main className="min-h-screen grid place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-card border border-line rounded-2xl p-6 space-y-4">
        <h1 className="font-display text-2xl font-bold text-center">Nova senha</h1>
        <label className="block text-sm text-mute">Senha
          <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field + ' text-fg mt-1'} />
        </label>
        {msg && <p role="alert" className="text-sm text-amb">{msg}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-amb text-[#111113] font-semibold py-2.5 disabled:opacity-50">
          {busy ? 'Aguarde...' : 'Salvar senha'}
        </button>
      </form>
    </main>
  );
}

function Login() {
  const [signUp, setSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    const { data, error } = signUp
      ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: location.origin } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setMsg(ERRORS[error.code] ?? 'Não foi possível continuar. Tente novamente.');
    else if (signUp && !data.session) setMsg('Confira seu e-mail para confirmar a conta.');
  };

  const forgot = async () => {
    if (!email) return setMsg('Digite seu e-mail acima.');
    setBusy(true);
    setMsg('');
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
    setBusy(false);
    setMsg(error ? ERRORS[error.code] ?? 'Não foi possível continuar. Tente novamente.' : 'Se a conta existir, você receberá um link por e-mail.');
  };

  return (
    <main className="min-h-screen grid place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-card border border-line rounded-2xl p-6 space-y-4">
        <img src="/logo.svg" alt="" className="h-16 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-center">{signUp ? 'Criar conta no Toduks' : 'Entrar no Toduks'}</h1>
        <label className="block text-sm text-mute">E-mail
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field + ' text-fg mt-1'} />
        </label>
        <label className="block text-sm text-mute">Senha
          <input type="password" required minLength={signUp ? 8 : undefined} autoComplete={signUp ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} className={field + ' text-fg mt-1'} />
        </label>
        {msg && <p role="alert" className="text-sm text-amb">{msg}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-amb text-[#111113] font-semibold py-2.5 disabled:opacity-50">
          {busy ? 'Aguarde...' : signUp ? 'Criar conta' : 'Entrar'}
        </button>
        {!signUp && <button type="button" disabled={busy} onClick={forgot} className="w-full text-sm text-mute underline underline-offset-4">Esqueci a senha</button>}
        <button type="button" onClick={() => { setSignUp(!signUp); setMsg(''); }} className="w-full text-sm text-mute underline underline-offset-4">
          {signUp ? 'Já tenho conta' : 'Criar uma conta'}
        </button>
      </form>
    </main>
  );
}

export default function Gate() {
  const [session, setSession] = useState(undefined); // undefined = carregando
  const [recovery, setRecovery] = useState(false);
  useStoredTheme();
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
      let offline = null;
      try {
        if (s) localStorage.setItem('toduks:user', s.user.id);
        else if (event === 'SIGNED_OUT') localStorage.removeItem('toduks:user');
        else if (!navigator.onLine) offline = localStorage.getItem('toduks:user');
      } catch {}
      setSession(s ?? (offline ? { user: { id: offline } } : null));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!supabase) return <p className="p-6">Configure o arquivo .env.local (veja o README) e reinicie o npm run dev.</p>;
  if (session === undefined) return <p className="p-6 text-mute">Carregando...</p>;
  if (!session) return <Login />;
  if (recovery) return <NewPassword onDone={() => setRecovery(false)} />;
  return <App key={session.user.id} userId={session.user.id} onLogout={() => supabase.auth.signOut()} />;
}

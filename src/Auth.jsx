import { clearDeviceReminders } from './notifications.js';
import { t as tr } from './i18n.js';
import { useState, useEffect } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { supabase } from './supabase.js';
import App from './App.jsx';
import Install from './Install.jsx';
import { loadPrefs, applyAppearance } from './prefs.js';

const ERRORS = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail antes de entrar.',
  weak_password: 'Senha fraca. Use uma senha mais longa.',
  same_password: 'Use uma senha diferente da atual.',
  over_email_send_rate_limit: 'Muitos e-mails enviados. Tente mais tarde.',
};

function useStoredTheme() {
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const update = () => applyAppearance(loadPrefs());
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
}

const field = 'w-full h-12 bg-transparent border border-line rounded-xl px-4 text-fg focus:border-amb focus-visible:!outline-none';
const panel = 'space-y-4';
const link = 'text-sm text-mute hover:text-fg';
const enter = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: .35 } };

function Shell({ children }) {
  const { motion: animated } = loadPrefs();
  return (
    <MotionConfig reducedMotion={animated ? 'user' : 'always'}>
      <main className="font-auth min-h-screen grid place-items-center px-6 py-10">
        <div className="w-full max-w-xs space-y-8">
          <img src="/logo.svg" alt="Toduks" className="h-14 mx-auto" />
          {children}
          <Install className="text-center" />
          <p className="text-center text-xs text-mute"><a href="/legal.html" className="underline underline-offset-4">Privacidade, cookies, termos e direitos autorais</a></p>
        </div>
      </main>
    </MotionConfig>
  );
}

function Heading({ title }) {
  return <h1 className="font-title text-2xl font-semibold text-center">{title}</h1>;
}

function PasswordField({ value, onChange, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? 'text' : 'password'} required placeholder={tr("Senha")} aria-label={tr("Senha")} value={value} onChange={(e) => onChange(e.target.value)} className={field + ' pr-20'} {...props} />
      <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label={tr("Mostrar senha")} className="absolute right-3 top-0 h-12 text-xs text-mute hover:text-fg">
        {show ? tr("Ocultar") : tr("Mostrar")}
      </button>
    </div>
  );
}

function Message({ text }) {
  return text ? <p role="alert" className="text-sm text-center text-amb">{text}</p> : null;
}

function Submit({ busy, children }) {
  return (
    <motion.button disabled={busy} whileTap={{ scale: .97 }} className="w-full h-12 rounded-xl bg-amb text-[#111113] font-bold hover:brightness-105 disabled:opacity-50">
      {busy ? tr("Aguarde...") : children}
    </motion.button>
  );
}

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
    if (error) setMsg(tr(ERRORS[error.code] ?? 'Não foi possível continuar. Tente novamente.'));
    else onDone();
  };

  return (
    <Shell>
      <motion.form {...enter} onSubmit={submit} className={panel}>
        <Heading title={tr("Nova senha")} />
        <PasswordField autoComplete="new-password" minLength={8} value={password} onChange={setPassword} />
        <Message text={msg} />
        <Submit busy={busy}>{tr("Salvar senha")}</Submit>
      </motion.form>
    </Shell>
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
    if (error) setMsg(tr(ERRORS[error.code] ?? 'Não foi possível continuar. Tente novamente.'));
    else if (signUp && !data.session) setMsg(tr("Confira seu e-mail para confirmar a conta."));
  };

  const forgot = async () => {
    if (!email) return setMsg(tr("Digite seu e-mail acima."));
    setBusy(true);
    setMsg('');
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
    setBusy(false);
    setMsg(error ? tr(ERRORS[error.code] ?? 'Não foi possível continuar. Tente novamente.') : tr('Se a conta existir, você receberá um link por e-mail.'));
  };

  return (
    <Shell>
      <motion.form key={String(signUp)} {...enter} onSubmit={submit} className={panel}>
        <Heading title={signUp ? tr("Criar conta") : tr("Entrar")} />
        <input type="email" required autoComplete="email" placeholder="E-mail" aria-label="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        <PasswordField autoComplete={signUp ? 'new-password' : 'current-password'} minLength={signUp ? 8 : undefined} value={password} onChange={setPassword} />
        <Message text={msg} />
        <Submit busy={busy}>{signUp ? tr("Criar conta") : tr("Entrar")}</Submit>
        <div className="flex justify-center gap-6">
          {!signUp && <button type="button" disabled={busy} onClick={forgot} className={link}>{tr("Esqueci a senha")}</button>}
          <button type="button" onClick={() => { setSignUp(!signUp); setMsg(''); }} className={link}>{signUp ? tr("Já tenho conta") : tr("Criar conta")}</button>
        </div>
      </motion.form>
    </Shell>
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
      if (!s && !offline) void clearDeviceReminders();
      setSession(s ?? (offline ? { user: { id: offline } } : null));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!supabase) return <p className="p-6">{tr("Configure o arquivo .env.local (veja o README) e reinicie o npm run dev.")}</p>;
  if (session === undefined) return (
    <div role="status" className="min-h-screen grid place-items-center">
      <img src="/logo.svg" alt="" className="h-14 animate-pulse" />
      <span className="sr-only">{tr("Carregando...")}</span>
    </div>
  );
  if (!session) return <Login />;
  if (recovery) return <NewPassword onDone={() => setRecovery(false)} />;
  return <App key={session.user.id} userId={session.user.id} onLogout={() => supabase.auth.signOut()} />;
}

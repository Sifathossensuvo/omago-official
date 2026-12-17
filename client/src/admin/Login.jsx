import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Store } from 'lucide-react';
import { useAdmin } from './AdminContext';
import { useApp } from '../context/AppContext';

export default function Login() {
  const { user, ready, login } = useAdmin();
  const { settings } = useApp();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (ready && user) return <Navigate to="/admin" replace />;
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await login(email, pw); nav(loc.state?.from || '/admin', { replace: true }); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-brand p-4">
      <form onSubmit={submit} className="card animate-rise w-full max-w-sm space-y-4 p-7">
        <div className="text-center"><span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand text-brand-ink"><Store size={22} /></span><h1 className="text-xl font-extrabold">{settings?.siteName || 'Kenakata'} Admin</h1><p className="text-sm text-muted">Log in to manage your store</p></div>
        <div><label className="label" htmlFor="em">Email</label><input id="em" type="email" required autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" required autoComplete="current-password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
        {err && <p role="alert" className="rounded-xl bg-sale/10 px-3 py-2 text-sm text-sale">{err}</p>}
        <button className="btn btn-brand w-full !py-3" disabled={busy}><Lock size={16} />{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
    </div>
  );
}

import { useState } from 'react';
import { Link, useLocation, useNavigate, type Location } from 'react-router-dom';
import { LoginForm } from '../features/users';
import type { User } from '../features/users';
import { useAuth } from '../features/auth/useAuth';

interface LoginLocationState {
  from?: Location;
}

export function LoginPage() {
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LoginLocationState | null;

  const handleLogin = (user: User) => {
    setUser(user);
    navigate(state?.from?.pathname ?? '/watchlist', { replace: true });
  };

  return (
    <section className="mx-auto max-w-[420px] rounded-[20px] border border-slate-700/50 bg-slate-900/80 p-6 shadow-2xl sm:p-8">
      <span className="text-[11px] font-bold tracking-[0.13em] text-violet-300">WELCOME BACK</span>
      <h1 className="mb-2 mt-4 text-4xl font-extrabold tracking-[-0.06em] text-white">Log in</h1>
      <p className="mt-0 text-sm leading-6 text-slate-400">Sign in to open your private views.</p>
      {status && <p className="rounded-lg bg-emerald-500/10 p-3 text-sm leading-relaxed text-emerald-300">{status}</p>}
      {error && <p className="rounded-lg bg-red-500/10 p-3 text-sm leading-relaxed text-red-300">{error}</p>}
      <LoginForm
        onLogin={handleLogin}
        onStatusChange={setStatus}
        onError={setError}
        onSwitchToRegister={() => navigate('/register')}
      />
      <p className="mt-[22px] text-center text-[13px] text-slate-400">New here? <Link className="font-semibold text-violet-300 hover:text-white" to="/register">Create an account</Link></p>
    </section>
  );
}

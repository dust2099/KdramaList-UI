import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RegisterForm } from '../features/users';

export function RegisterPage() {
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  return (
    <section className="mx-auto max-w-[420px] rounded-[20px] border border-slate-700/50 bg-slate-900/80 p-6 shadow-2xl sm:p-8">
      <span className="text-[11px] font-bold tracking-[0.13em] text-violet-300">JOIN THE LIST</span>
      <h1 className="mb-2 mt-4 text-4xl font-extrabold tracking-[-0.06em] text-white">Create an account</h1>
      <p className="mt-0 text-sm leading-6 text-slate-400">Register to start building your own drama list.</p>
      {status && <p className="rounded-lg bg-emerald-500/10 p-3 text-sm leading-relaxed text-emerald-300">{status}</p>}
      {error && <p className="rounded-lg bg-red-500/10 p-3 text-sm leading-relaxed text-red-300">{error}</p>}
      <RegisterForm
        onRegistered={() => setError('')}
        onStatusChange={setStatus}
        onError={setError}
        onSwitchToLogin={() => navigate('/login')}
      />
      <p className="mt-[22px] text-center text-[13px] text-slate-400">Already have an account? <Link className="font-semibold text-violet-300 hover:text-white" to="/login">Log in</Link></p>
    </section>
  );
}

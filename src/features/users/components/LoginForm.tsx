import { useState, type FormEvent } from 'react';
import { userApi } from '../api/userApi';
import type { User } from '../types/userTypes';

interface LoginFormProps {
  onLogin: (user: User) => void;
  onStatusChange: (status: string) => void;
  onError: (error: string) => void;
  onSwitchToRegister: () => void;
}

export function LoginForm({
  onLogin,
  onStatusChange,
  onError,
  onSwitchToRegister,
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onError('');
    onStatusChange('Logging in...');

    try {
      const { user } = await userApi.login({ email, password });
      onLogin(user);
      onStatusChange('Logged in successfully! Access token saved in memory.');
    } catch (error) {
      onStatusChange('');
      onError(error instanceof Error ? error.message : 'Login failed');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="min-h-11 rounded-xl border border-slate-600/50 bg-slate-950 px-3 text-slate-100 outline-none placeholder:text-slate-500 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15"
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="min-h-11 rounded-xl border border-slate-600/50 bg-slate-950 px-3 text-slate-100 outline-none placeholder:text-slate-500 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15"
        required
      />
      <button type="submit" className="min-h-11 rounded-xl bg-violet-500 px-4 font-semibold text-white transition hover:bg-violet-600">Log In</button>
      <button type="button" onClick={onSwitchToRegister} className="min-h-11 rounded-xl border border-slate-600/50 bg-transparent px-4 font-semibold text-slate-300 transition hover:bg-white/5">
        Create an account
      </button>
    </form>
  );
}

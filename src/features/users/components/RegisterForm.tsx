import { useState, type FormEvent } from 'react';
import { userApi } from '../api/userApi';

interface RegisterFormProps {
  onRegistered: () => void;
  onStatusChange: (status: string) => void;
  onError: (error: string) => void;
  onSwitchToLogin: () => void;
}

export function RegisterForm({
  onRegistered,
  onStatusChange,
  onError,
  onSwitchToLogin,
}: RegisterFormProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onError('');
    onStatusChange('Registering...');

    try {
      await userApi.register({ email, password, username });
      onRegistered();
      onStatusChange('Registration successful. You can now log in.');
    } catch (error) {
      onStatusChange('');
      onError(error instanceof Error ? error.message : 'Registration failed');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        className="min-h-11 rounded-xl border border-slate-600/50 bg-slate-950 px-3 text-slate-100 outline-none placeholder:text-slate-500 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15"
        required
      />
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
      <button type="submit" className="min-h-11 rounded-xl bg-violet-500 px-4 font-semibold text-white transition hover:bg-violet-600">Register</button>
      <button type="button" onClick={onSwitchToLogin} className="min-h-11 rounded-xl border border-slate-600/50 bg-transparent px-4 font-semibold text-slate-300 transition hover:bg-white/5">
        Back to Log In
      </button>
    </form>
  );
}

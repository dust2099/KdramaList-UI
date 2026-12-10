import { useState } from 'react';
import { ProfileEditForm } from '../features/users';
import { useAuth } from '../features/auth/useAuth';

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [status, setStatus] = useState('');

  if (!user) return null;

  return (
    <section className="mx-auto max-w-[820px]">
      <span className="text-[11px] font-bold tracking-[0.13em] text-violet-300">PRIVATE PAGE · SIGNED-IN USERS</span>
      <h1 className="my-4 text-4xl font-extrabold tracking-[-0.06em] text-white sm:text-5xl">Your profile</h1>
      <p className="max-w-[620px] text-base leading-7 text-slate-400">A second protected view, with the existing profile update form.</p>
      <div className="my-7 flex items-center gap-4 rounded-2xl border border-slate-700/50 bg-slate-900/70 p-5">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-violet-700 text-lg font-bold text-white">{user.username.charAt(0).toUpperCase()}</div>
        <div>
          <h2 className="mb-2 mt-0 text-[17px] font-semibold text-slate-100">{user.username}</h2>
          <p className="text-[13px] leading-relaxed text-slate-400">{user.email}</p>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-5">
        <h2 className="mb-3 mt-0 text-[17px] font-semibold text-slate-100">Edit username</h2>
        {status && <p className="rounded-lg bg-emerald-500/10 p-3 text-sm leading-relaxed text-emerald-300">{status}</p>}
        <ProfileEditForm
          user={user}
          onSuccess={setUser}
          onStatusChange={setStatus}
        />
      </div>
    </section>
  );
}

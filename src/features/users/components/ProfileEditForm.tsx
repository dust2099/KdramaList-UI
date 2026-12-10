import { useState, type FormEvent } from 'react';
import { useUpdateProfile } from '../hooks/useUpdateProfile';
import type { User } from '../types/userTypes';

interface Props {
  user: User;
  onSuccess: (updatedUser: User) => void;
  onStatusChange: (status: string) => void;
}

export function ProfileEditForm({ user, onSuccess, onStatusChange }: Props) {
  const [username, setUsername] = useState(user.username);
  const { updateProfile, isLoading, error } = useUpdateProfile();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    onStatusChange('Updating username...');
    const updated = await updateProfile(user.id, { username });
    if (updated) {
      onSuccess(updated);
      onStatusChange('Success! Protected route worked.');
    } else {
      onStatusChange('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3"
    >
      <input
        type="text"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        disabled={isLoading}
        className="min-h-11 rounded-xl border border-slate-600/50 bg-slate-950 px-3 text-slate-100 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 disabled:opacity-50"
      />
      <button type="submit" disabled={isLoading} className="min-h-11 rounded-xl bg-violet-500 px-4 font-semibold text-white transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-50">
        {isLoading ? 'Saving...' : 'Save Changes'}
      </button>
      {error && <p className="text-sm text-red-300">{error}</p>}
    </form>
  );
}

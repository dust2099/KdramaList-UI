import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';

export function AppLayout() {
  const { user, logout } = useAuth();
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogout = async () => {
    setError('');
    try {
      await logout();
      navigate('/');
    } catch (logoutError) {
      setError(logoutError instanceof Error ? logoutError.message : 'Logout failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#080d18] bg-[radial-gradient(ellipse_at_75%_0%,rgb(91_33_182_/_18%),transparent_38rem)] text-slate-100">
      <header className="flex min-h-[76px] items-center justify-between gap-6 border-b border-slate-700/40 px-5 py-4 sm:px-8 lg:px-[88px] max-md:flex-wrap">
        <Link className="whitespace-nowrap text-lg font-bold tracking-tight text-white" to="/">K-Drama List</Link>
        <nav aria-label="Main navigation" className="flex items-center gap-5 text-sm text-slate-400 max-md:order-3 max-md:w-full max-md:justify-between">
          <Link className="transition-colors hover:text-white" to="/">Home</Link>
          <Link className="transition-colors hover:text-white" to="/series">Series</Link>
          <Link className="transition-colors hover:text-white" to="/about">About</Link>
          <Link className="transition-colors hover:text-white" to="/watchlist">Watchlist</Link>
          {user && <Link className="transition-colors hover:text-white" to="/profile">Profile</Link>}
          {user?.role === 'admin' && <Link className="transition-colors hover:text-white" to="/admin/series">Manage</Link>}
        </nav>
        <div className="ml-auto flex items-center gap-3 whitespace-nowrap">
          {user ? (
            <>
              <span className="text-sm text-violet-300 max-sm:hidden">{user.username}</span>
              <button className="rounded-xl border border-slate-600/50 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link className="text-sm text-slate-400 transition-colors hover:text-white" to="/login">Log in</Link>
              <Link className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-violet-500 px-4 text-sm font-semibold text-white transition hover:bg-violet-600" to="/register">Sign up</Link>
            </>
          )}
        </div>
      </header>

      {error && <p className="mx-auto mt-4 w-full max-w-[1040px] rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      <main className="mx-auto min-h-[calc(100vh-150px)] w-full max-w-[1080px] px-5 py-[72px] sm:px-8 max-md:py-12">
        <Outlet />
      </main>
      <footer className="border-t border-slate-700/40 px-5 py-6 text-center text-xs text-slate-500">
        A small routing playground — public pages are open, private pages require login.
      </footer>
    </div>
  );
}

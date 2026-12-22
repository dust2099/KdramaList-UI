import { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useAuth } from '../features/auth/useAuth';

export function AppLayout() {
  const { user, logout } = useAuth();
  const [error, setError] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  };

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
    <div className="min-h-screen bg-background bg-[radial-gradient(ellipse_at_75%_0%,rgb(91_33_182_/_14%),transparent_38rem)] text-foreground transition-colors">
      <header className="flex min-h-[76px] items-center justify-between gap-6 border-b border-border px-5 py-4 sm:px-8 lg:px-[88px] max-md:flex-wrap">
        <Link className="whitespace-nowrap text-lg font-bold tracking-tight text-foreground" to="/">K-Drama List</Link>
        <nav aria-label="Main navigation" className="flex items-center gap-5 text-sm text-muted-foreground max-md:order-3 max-md:w-full max-md:justify-between">
          <Link className="transition-colors hover:text-foreground" to="/">Home</Link>
          <Link className="transition-colors hover:text-foreground" to="/series">Series</Link>
          <Link className="transition-colors hover:text-foreground" to="/about">About</Link>
          <Link className="transition-colors hover:text-foreground" to="/watchlist">Watchlist</Link>
          {user && <Link className="transition-colors hover:text-foreground" to="/profile">Profile</Link>}
          {user?.role === 'admin' && <Link className="transition-colors hover:text-foreground" to="/admin/series">Manage</Link>}
        </nav>
        <div className="ml-auto flex items-center gap-3 whitespace-nowrap">
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-xl border border-border bg-card text-foreground transition hover:bg-muted"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {user ? (
            <>
              <span className="text-sm text-violet-600 dark:text-violet-300 max-sm:hidden">{user.username}</span>
              <button className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link className="text-sm text-muted-foreground transition-colors hover:text-foreground" to="/login">Log in</Link>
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

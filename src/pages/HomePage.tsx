import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';

export function HomePage() {
  const { user } = useAuth();

  return (
    <section className="py-[30px] sm:py-10">
      <span className="text-[11px] font-bold tracking-[0.13em] text-violet-300">PUBLIC PAGE · EVERYONE CAN VISIT</span>
      <h1 className="my-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.065em] text-white sm:text-6xl">Your next favorite<br />K-drama starts here.</h1>
      <p className="max-w-[620px] text-base leading-7 text-slate-400">
        Keep track of the shows you love, the ones you are watching, and what to start next.
        This home page is public; your personal watchlist is for signed-in users.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-violet-500 px-4 text-sm font-semibold text-white transition hover:-translate-y-px hover:bg-violet-600" to={user ? '/watchlist' : '/register'}>
          {user ? 'Open my watchlist' : 'Create your account'}
        </Link>
        <Link className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-slate-600/50 bg-white/5 px-4 text-sm font-semibold text-slate-200 transition hover:-translate-y-px hover:bg-white/10" to="/about">Explore the public page</Link>
      </div>
      <div className="mt-16 grid grid-cols-1 gap-4 md:mt-[76px] md:grid-cols-3">
        <article className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-[22px]">
          <span className="text-xs font-bold text-violet-300">01</span>
          <h2 className="my-2 text-[17px] font-semibold text-slate-100">Discover</h2>
          <p className="text-[13px] leading-relaxed text-slate-400">Browse a sample of the kind of drama details your app can show.</p>
        </article>
        <article className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-[22px]">
          <span className="text-xs font-bold text-violet-300">02</span>
          <h2 className="my-2 text-[17px] font-semibold text-slate-100">Keep track</h2>
          <p className="text-[13px] leading-relaxed text-slate-400">Use a private watchlist view as a starting point for your real data.</p>
        </article>
        <article className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-[22px]">
          <span className="text-xs font-bold text-violet-300">03</span>
          <h2 className="my-2 text-[17px] font-semibold text-slate-100">Make it yours</h2>
          <p className="text-[13px] leading-relaxed text-slate-400">These are simple test views you can freely reshape as the app grows.</p>
        </article>
      </div>
    </section>
  );
}

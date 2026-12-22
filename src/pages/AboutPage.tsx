import { Link } from 'react-router-dom';

export function AboutPage() {
  return (
    <section className="mx-auto max-w-[820px]">
      <span className="text-[11px] font-bold tracking-[0.13em] text-violet-300">PUBLIC PAGE</span>
      <h1 className="my-4 text-4xl font-extrabold tracking-[-0.06em] text-white sm:text-5xl">About this playground</h1>
      <p className="max-w-[620px] text-base leading-7 text-slate-400">
        This view is public, so it remains available whether or not you are logged in.
        Use it as an example for help pages, discovery pages, or other content everyone
        should be able to see.
      </p>
      <div className="my-7 rounded-2xl border border-slate-700/50 bg-slate-900/70 p-[22px] text-violet-700 dark:text-violet-200">
        <strong>Try the access rules</strong>
        <p className="mb-0 mt-2 leading-relaxed text-slate-400">Open Watchlist while signed out to see the login redirect. Sign in to return to the private view.</p>
      </div>
      <Link className="font-semibold text-violet-300 hover:text-white" to="/watchlist">Try the protected watchlist →</Link>
    </section>
  );
}

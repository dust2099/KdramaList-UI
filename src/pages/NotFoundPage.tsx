import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-[820px]">
      <span className="text-[11px] font-bold tracking-[0.13em] text-violet-300">404 · PAGE NOT FOUND</span>
      <h1 className="my-4 text-4xl font-extrabold tracking-[-0.06em] text-white sm:text-5xl">This page wandered off.</h1>
      <p className="mb-6 max-w-[620px] text-base leading-7 text-slate-400">The address does not match one of the playground views.</p>
      <Link className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-violet-500 px-4 text-sm font-semibold text-white transition hover:bg-violet-600" to="/">Back home</Link>
    </section>
  );
}

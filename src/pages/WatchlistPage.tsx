const sampleDramas = [
  { title: 'Crash Landing on You', year: 2019, status: 'Completed', genre: 'Romance · Drama', art: 'bg-gradient-to-br from-violet-600 to-pink-500' },
  { title: 'Twenty-Five Twenty-One', year: 2022, status: 'Watching', genre: 'Coming of age · Romance', art: 'bg-gradient-to-br from-cyan-700 to-green-500' },
  { title: 'Extraordinary Attorney Woo', year: 2022, status: 'Plan to watch', genre: 'Legal · Drama', art: 'bg-gradient-to-br from-orange-600 to-yellow-500' },
];

export function WatchlistPage() {
  return (
    <section className="mx-auto max-w-[820px]">
      <span className="text-[11px] font-bold tracking-[0.13em] text-violet-300">PRIVATE PAGE · SIGNED-IN USERS</span>
      <h1 className="my-4 text-4xl font-extrabold tracking-[-0.06em] text-white sm:text-5xl">My watchlist</h1>
      <p className="max-w-[620px] text-base leading-7 text-slate-400">
        This is sample content to demonstrate a protected view. Replace these examples
        with data from your API when you are ready.
      </p>
      <div className="mt-[30px] grid gap-[13px]">
        {sampleDramas.map((drama, index) => (
          <article className="flex items-center gap-4 rounded-2xl border border-slate-700/50 bg-slate-900/70 p-[13px]" key={drama.title}>
            <div className={`grid h-[82px] w-[74px] shrink-0 place-items-center rounded-xl text-sm font-bold text-white/80 max-sm:h-[68px] max-sm:w-[56px] ${drama.art}`} aria-hidden="true">
              <span>{String(index + 1).padStart(2, '0')}</span>
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.09em] text-violet-300">{drama.status}</span>
              <h2 className="mb-2 mt-1.5 text-[17px] font-semibold text-slate-100">{drama.title}</h2>
              <p className="text-[13px] leading-relaxed text-slate-400">{drama.year} <span aria-hidden="true">·</span> {drama.genre}</p>
            </div>
            <span className="px-2 text-xl text-slate-500 max-sm:px-1" aria-hidden="true">↗</span>
          </article>
        ))}
      </div>
    </section>
  );
}

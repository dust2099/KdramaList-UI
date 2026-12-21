import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { seriesApi } from '../features/series/seriesApi';
import { SeriesPoster } from '../features/series/components/SeriesPoster';
import type { UserSeries } from '../features/series/seriesTypes';

export function WatchlistPage() {
  const [series, setSeries] = useState<UserSeries[]>([]);
  const [episodeNumber, setEpisodeNumber] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    seriesApi.getMySeries()
      .then((items) => {
        if (active) setSeries(items);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load your watchlist');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const refresh = async () => {
    setSeries(await seriesApi.getMySeries());
  };

  const handleFavorite = async (item: UserSeries) => {
    setBusy(true);
    setError('');
    try {
      await seriesApi.setFavorite(item.id, false);
      await refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not update favorite');
    } finally {
      setBusy(false);
    }
  };

  const handleEpisode = async (item: UserSeries, episodeNumber: number) => {
    setBusy(true);
    setError('');
    try {
      await seriesApi.setEpisodeWatched(item.id, episodeNumber, false);
      await refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not update watched episodes');
    } finally {
      setBusy(false);
    }
  };

  const handleMarkEpisode = async (item: UserSeries) => {
    const number = Number(episodeNumber[item.id]);
    if (!Number.isInteger(number) || number < 1) {
      setError('Enter a positive episode number.');
      return;
    }
    if (item.totalEpisodes !== null && number > item.totalEpisodes) {
      setError(`Episode number cannot exceed ${item.totalEpisodes}.`);
      return;
    }

    setBusy(true);
    setError('');
    try {
      await seriesApi.setEpisodeWatched(item.id, number, true);
      await refresh();
      setEpisodeNumber((current) => ({ ...current, [item.id]: '' }));
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not mark episode');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-[820px]">
      <span className="text-[11px] font-bold tracking-[0.13em] text-violet-300">PRIVATE PAGE · SIGNED-IN USERS</span>
      <h1 className="my-4 text-4xl font-extrabold tracking-[-0.06em] text-white sm:text-5xl">My watchlist</h1>
      <p className="max-w-[620px] text-base leading-7 text-slate-400">
        Your favorites and episode progress. Browse the <Link className="text-violet-300 hover:text-white" to="/series">series catalog</Link> to add more.
      </p>

      {error && <p role="alert" className="mt-5 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      {loading ? (
        <p className="mt-8 text-slate-400">Loading your watchlist...</p>
      ) : series.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-slate-700/50 bg-slate-900/70 p-6 text-slate-400">
          You have not saved any dramas yet.
        </p>
      ) : (
        <div className="mt-[30px] grid gap-[13px]">
          {series.map((item) => (
            <article key={item.id} className="relative isolate overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-900/70">
              <SeriesPoster posterUrl={item.posterUrl} title={item.title} className="absolute inset-0 h-full w-full object-cover" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/90 to-slate-950/95" />
              <div className="relative z-10 ml-auto max-w-[88%] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[17px] font-semibold text-slate-100">{item.title}</h2>
                    <p className="mt-1 text-[13px] font-medium text-slate-200">
                      {[item.releaseYear, item.totalEpisodes ? `${item.totalEpisodes} episodes` : null].filter(Boolean).join(' · ') || 'Details coming soon'}
                    </p>
                  </div>
                  {item.isFavorite && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleFavorite(item)}
                      className="rounded-lg border border-slate-600/50 px-3 py-2 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-50"
                    >
                      Remove favorite
                    </button>
                  )}
                </div>
                {item.watchedEpisodes.length > 0 ? (
                  <div className="mt-4">
                    <p className="mb-2 text-sm text-slate-300">Watched episodes</p>
                    <div className="flex flex-wrap gap-2">
                      {item.watchedEpisodes.map((episode) => (
                        <button
                          key={episode}
                          type="button"
                          disabled={busy}
                          onClick={() => handleEpisode(item, episode)}
                          aria-label={`Unmark episode ${episode} of ${item.title}`}
                          className="rounded-lg bg-violet-500/15 px-3 py-1.5 text-sm text-violet-200 hover:bg-violet-500/25 disabled:opacity-50"
                        >
                          Ep {episode} ×
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-slate-400">No episodes marked watched.</p>
                )}
                <form
                  className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-700/50 pt-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    handleMarkEpisode(item);
                  }}
                >
                  <label className="text-sm text-slate-300" htmlFor={`episode-${item.id}`}>Add watched episode</label>
                  <input
                    id={`episode-${item.id}`}
                    type="number"
                    min="1"
                    max={item.totalEpisodes ?? undefined}
                    value={episodeNumber[item.id] ?? ''}
                    disabled={busy}
                    onChange={(event) => setEpisodeNumber((current) => ({ ...current, [item.id]: event.target.value }))}
                    className="w-24 rounded-lg border border-slate-600/50 bg-slate-950 px-2 py-2 text-sm text-white disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-xl bg-violet-500 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-600 disabled:opacity-50"
                  >
                    Mark watched
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

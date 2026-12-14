import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import { seriesApi } from '../features/series/seriesApi';
import type { Series, UserSeries } from '../features/series/seriesTypes';

export function SeriesPage() {
  const { user } = useAuth();
  const [series, setSeries] = useState<Series[]>([]);
  const [mySeries, setMySeries] = useState<UserSeries[]>([]);
  const [episodeNumber, setEpisodeNumber] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busySeriesId, setBusySeriesId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    const loadSeries = async () => {
      setLoading(true);
      setError('');
      try {
        const [catalog, watchlist] = await Promise.all([
          seriesApi.getSeries(),
          user ? seriesApi.getMySeries() : Promise.resolve([]),
        ]);
        if (active) {
          setSeries(catalog);
          setMySeries(watchlist);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load series');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSeries();
    return () => {
      active = false;
    };
  }, [user]);

  const refreshMySeries = async () => {
    setMySeries(await seriesApi.getMySeries());
  };

  const handleFavorite = async (item: Series) => {
    const current = mySeries.find((entry) => entry.id === item.id);
    setBusySeriesId(item.id);
    setError('');
    try {
      await seriesApi.setFavorite(item.id, !current?.isFavorite);
      await refreshMySeries();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not update favorite');
    } finally {
      setBusySeriesId(null);
    }
  };

  const handleMarkEpisode = async (item: Series) => {
    const number = Number(episodeNumber[item.id]);
    if (!Number.isInteger(number) || number < 1) {
      setError('Enter a positive episode number.');
      return;
    }

    setBusySeriesId(item.id);
    setError('');
    try {
      await seriesApi.setEpisodeWatched(item.id, number, true);
      await refreshMySeries();
      setEpisodeNumber((current) => ({ ...current, [item.id]: '' }));
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not mark episode');
    } finally {
      setBusySeriesId(null);
    }
  };

  return (
    <section className="mx-auto max-w-[980px]">
      <span className="text-[11px] font-bold tracking-[0.13em] text-violet-300">PUBLIC CATALOG</span>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="my-4 text-4xl font-extrabold tracking-[-0.06em] text-white sm:text-5xl">K-dramas</h1>
          <p className="max-w-[620px] text-base leading-7 text-slate-400">
            Browse the catalog. Sign in to save favorites and track watched episodes.
          </p>
        </div>
        {user?.role === 'admin' && (
          <Link className="rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-600" to="/admin/series">
            Manage series
          </Link>
        )}
      </div>

      {error && <p role="alert" className="mt-5 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      {loading ? (
        <p className="mt-8 text-slate-400">Loading series...</p>
      ) : series.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-slate-700/50 bg-slate-900/70 p-6 text-slate-400">No series have been added yet.</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {series.map((item) => {
            const saved = mySeries.find((entry) => entry.id === item.id);
            return (
              <article key={item.id} className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-5">
                <h2 className="text-xl font-semibold text-slate-100">{item.title}</h2>
                <p className="mt-2 text-sm text-slate-400">
                  {[item.releaseYear, item.totalEpisodes ? `${item.totalEpisodes} episodes` : null].filter(Boolean).join(' · ') || 'Details coming soon'}
                </p>
                {item.synopsis && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">{item.synopsis}</p>}
                {item.posterUrl && (
                  <a className="mt-3 inline-block text-sm text-violet-300 hover:text-white" href={item.posterUrl} target="_blank" rel="noreferrer">
                    View poster
                  </a>
                )}
                {user ? (
                  <div className="mt-5 border-t border-slate-700/50 pt-4">
                    <button
                      type="button"
                      disabled={busySeriesId === item.id}
                      onClick={() => handleFavorite(item)}
                      className="rounded-xl border border-slate-600/50 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-50"
                    >
                      {saved?.isFavorite ? 'Remove favorite' : 'Add to favorites'}
                    </button>
                    <form
                      className="mt-3 flex flex-wrap items-center gap-2"
                      onSubmit={(event) => {
                        event.preventDefault();
                        handleMarkEpisode(item);
                      }}
                    >
                      <label className="text-sm text-slate-400" htmlFor={`episode-${item.id}`}>Watched episode</label>
                      <input
                        id={`episode-${item.id}`}
                        type="number"
                        min="1"
                        max={item.totalEpisodes ?? undefined}
                        value={episodeNumber[item.id] ?? ''}
                        onChange={(event) => setEpisodeNumber((current) => ({ ...current, [item.id]: event.target.value }))}
                        className="w-24 rounded-lg border border-slate-600/50 bg-slate-950 px-2 py-2 text-sm text-white"
                      />
                      <button
                        type="submit"
                        disabled={busySeriesId === item.id}
                        className="rounded-xl bg-violet-500 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-600 disabled:opacity-50"
                      >
                        Mark watched
                      </button>
                    </form>
                    {saved && saved.watchedEpisodes.length > 0 && (
                      <p className="mt-2 text-xs text-slate-400">Watched: {saved.watchedEpisodes.join(', ')}</p>
                    )}
                  </div>
                ) : (
                  <p className="mt-5 border-t border-slate-700/50 pt-4 text-sm text-slate-400">
                    <Link className="font-semibold text-violet-300 hover:text-white" to="/login">Log in</Link> to save this drama or track episodes.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

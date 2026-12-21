import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import { seriesApi } from '../features/series/seriesApi';
import { SeriesPoster } from '../features/series/components/SeriesPoster';
import type { Series, UserSeries } from '../features/series/seriesTypes';

export function SeriesPage() {
  const { user } = useAuth();
  const [series, setSeries] = useState<Series[]>([]);
  const [mySeries, setMySeries] = useState<UserSeries[]>([]);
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
              <article key={item.id} className="relative isolate overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-900/70">
                <SeriesPoster posterUrl={item.posterUrl} title={item.title} className="absolute inset-0 h-full w-full object-cover" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/90 to-slate-950/95" />
                <div className="relative z-10 ml-auto max-w-[88%] p-5">
                  <h2 className="text-xl font-semibold text-slate-100">{item.title}</h2>
                  <p className="mt-2 text-sm font-medium text-slate-200">
                    {[item.releaseYear, item.totalEpisodes ? `${item.totalEpisodes} episodes` : null].filter(Boolean).join(' · ') || 'Details coming soon'}
                  </p>
                  {item.synopsis && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">{item.synopsis}</p>}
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
                    </div>
                  ) : (
                    <p className="mt-5 border-t border-slate-700/50 pt-4 text-sm text-slate-400">
                      <Link className="font-semibold text-violet-300 hover:text-white" to="/login">Log in</Link> to save this drama or track episodes.
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

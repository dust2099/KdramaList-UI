import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Check, CheckCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import { seriesApi } from '../features/series/seriesApi';
import { SeriesPoster } from '../features/series/components/SeriesPoster';
import type { Series, UserSeries } from '../features/series/seriesTypes';

function ScrollingTitle({ title }: { title: string }) {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [scrollDistance, setScrollDistance] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const text = textRef.current;
    if (!container || !text) return;

    const measureOverflow = () => {
      setScrollDistance(Math.max(0, text.scrollWidth - container.clientWidth));
    };

    measureOverflow();
    const observer = new ResizeObserver(measureOverflow);
    observer.observe(container);
    observer.observe(text);
    return () => observer.disconnect();
  }, [title]);

  const titleStyle: CSSProperties & { '--title-scroll-distance': string } = {
    '--title-scroll-distance': `-${scrollDistance}px`,
  };

  return (
    <h2
      ref={containerRef}
      className="series-title-marquee h-7 overflow-hidden whitespace-nowrap text-xl font-semibold text-slate-100"
    >
      <span ref={textRef} title={title} style={titleStyle} className="series-title-marquee__text inline-block">
        {title}
      </span>
    </h2>
  );
}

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

  const handleFinished = async (item: Series) => {
    if (!item.totalEpisodes) return;
    const saved = mySeries.find((entry) => entry.id === item.id);
    setBusySeriesId(item.id);
    setError('');
    try {
      await seriesApi.setFinished(
        item.id,
        !(saved?.isFinished ?? false),
      );
      await refreshMySeries();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not update finished status');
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
        <div className="mt-8 grid auto-rows-fr gap-4 sm:grid-cols-2">
          {series.map((item) => {
            const saved = mySeries.find((entry) => entry.id === item.id);
            return (
              <article key={item.id} className="group relative isolate flex h-full overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-900/70">
                <SeriesPoster
                  posterUrl={item.posterUrl}
                  title={item.title}
                  objectPosition={`${item.posterPositionX}% ${item.posterPositionY}%`}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-white/35 via-white/55 to-white/65 dark:from-slate-950/55 dark:via-slate-950/55 dark:to-slate-950/55" />
                <div className="relative z-10 ml-auto flex h-full w-[88%] flex-col rounded-2xl border border-transparent p-5 transition-all duration-200 group-hover:border-white/70 group-hover:bg-white/85 group-hover:shadow-xl group-hover:backdrop-blur-md dark:group-hover:border-slate-700/70 dark:group-hover:bg-slate-950/80">
                  <ScrollingTitle title={item.title} />
                  <p className="mt-2 h-5 truncate text-sm font-medium text-slate-200">
                    {[item.releaseYear, item.totalEpisodes ? `${item.totalEpisodes} episodes` : null].filter(Boolean).join(' · ') || 'Details coming soon'}
                  </p>
                  <p className="mt-3 h-[4.5rem] overflow-hidden text-sm leading-6 text-slate-300 line-clamp-3">
                    {item.synopsis ?? ''}
                  </p>
                  {user ? (
                    <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-700/50 pt-4">
                      <button
                        type="button"
                        disabled={busySeriesId === item.id}
                        onClick={() => handleFavorite(item)}
                        aria-pressed={saved?.isFavorite ?? false}
                        aria-label={saved?.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                        title={saved?.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                        className={`grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:hover:bg-white/10 disabled:opacity-50 ${
                          saved?.isFavorite
                            ? 'text-amber-500'
                            : 'text-slate-600 dark:text-slate-200'
                        }`}
                      >
                        <Star
                          aria-hidden="true"
                          className="h-6 w-6"
                          fill={saved?.isFavorite ? 'currentColor' : 'none'}
                          strokeWidth={3}
                        />
                      </button>
                      {item.totalEpisodes && (
                        <button
                          type="button"
                          disabled={busySeriesId === item.id}
                          onClick={() => handleFinished(item)}
                          aria-pressed={saved?.isFinished ?? false}
                          aria-label={saved?.isFinished ? 'Mark as not finished' : 'Mark as finished'}
                          title={saved?.isFinished ? 'Mark as not finished' : 'Mark as finished'}
                          className={`grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:hover:bg-white/10 disabled:opacity-50 ${
                            saved?.isFinished
                              ? 'text-violet-600 dark:text-violet-300'
                              : 'text-slate-600 dark:text-slate-200'
                          }`}
                        >
                          {saved?.isFinished
                            ? <CheckCheck aria-hidden="true" className="h-6 w-6" strokeWidth={3} />
                            : <Check aria-hidden="true" className="h-6 w-6" strokeWidth={3} />}
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="mt-auto h-9 truncate whitespace-nowrap border-t border-slate-700/50 pt-4 text-sm text-slate-400">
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

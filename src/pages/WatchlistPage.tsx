import { useEffect, useState } from 'react';
import { Check, CheckCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { seriesApi } from '../features/series/seriesApi';
import { SeriesPoster } from '../features/series/components/SeriesPoster';
import type { UserSeries } from '../features/series/seriesTypes';

export function WatchlistPage() {
  const [series, setSeries] = useState<UserSeries[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [expandedSeriesId, setExpandedSeriesId] = useState<number | null>(null);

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
      await seriesApi.setFavorite(item.id, !item.isFavorite);
      await refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not update favorite');
    } finally {
      setBusy(false);
    }
  };

  const handleEpisodeProgress = async (item: UserSeries, episodeNumber: number) => {
    setBusy(true);
    setError('');
    try {
      await seriesApi.setEpisodeProgress(
        item.id,
        episodeNumber,
        item.watchedEpisodes,
      );
      await refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not update watched episodes');
    } finally {
      setBusy(false);
    }
  };

  const handleFinished = async (item: UserSeries) => {
    if (!item.totalEpisodes) return;
    setBusy(true);
    setError('');
    try {
      await seriesApi.setFinished(
        item.id,
        !item.isFinished,
      );
      await refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Could not update finished status');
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
            <article
              key={item.id}
              role="button"
              tabIndex={0}
              aria-expanded={expandedSeriesId === item.id}
              onClick={() => setExpandedSeriesId((current) =>
                current === item.id ? null : item.id,
              )}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setExpandedSeriesId((current) =>
                    current === item.id ? null : item.id,
                  );
                }
              }}
              className="group relative isolate cursor-pointer overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-900/70"
            >
              <SeriesPoster
                posterUrl={item.posterUrl}
                title={item.title}
                objectPosition={`${item.posterPositionX}% ${item.posterPositionY}%`}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-white/35 via-white/55 to-white/65 dark:from-slate-950/55 dark:via-slate-950/55 dark:to-slate-950/55" />
              <div className="relative z-10 ml-auto max-w-[88%] rounded-2xl border border-transparent p-5 transition-all duration-200 group-hover:border-white/70 group-hover:bg-white/85 group-hover:shadow-xl group-hover:backdrop-blur-md dark:group-hover:border-slate-700/70 dark:group-hover:bg-slate-950/80">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[17px] font-semibold text-slate-100">{item.title}</h2>
                    <p className="mt-1 text-[13px] font-medium text-slate-200">
                      {[item.releaseYear, item.isFinished ? null : item.totalEpisodes ? `${item.totalEpisodes} episodes` : null].filter(Boolean).join(' · ') || 'Details coming soon'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleFavorite(item);
                      }}
                      aria-pressed={item.isFavorite}
                      aria-label={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                      title={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                      className={`grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:hover:bg-white/10 disabled:opacity-50 ${
                        item.isFavorite
                          ? 'text-amber-500'
                          : 'text-slate-600 dark:text-slate-200'
                      }`}
                    >
                      <Star
                        aria-hidden="true"
                        className="h-6 w-6"
                        fill={item.isFavorite ? 'currentColor' : 'none'}
                        strokeWidth={3}
                      />
                    </button>
                    {item.totalEpisodes !== null && item.totalEpisodes > 0 && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleFinished(item);
                        }}
                        aria-pressed={item.isFinished}
                        aria-label={item.isFinished ? 'Mark as not finished' : 'Mark as finished'}
                        title={item.isFinished ? 'Mark as not finished' : 'Mark as finished'}
                        className={`grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:hover:bg-white/10 disabled:opacity-50 ${
                          item.isFinished
                            ? 'text-violet-600 dark:text-violet-300'
                            : 'text-slate-600 dark:text-slate-200'
                        }`}
                      >
                        {item.isFinished
                          ? <CheckCheck aria-hidden="true" className="h-6 w-6" strokeWidth={3} />
                          : <Check aria-hidden="true" className="h-6 w-6" strokeWidth={3} />}
                      </button>
                    )}
                </div>
                {expandedSeriesId === item.id &&
                item.totalEpisodes !== null &&
                item.totalEpisodes > 0 &&
                !item.isFinished ? (
                  <div className="mt-4 border-t border-slate-700/50 pt-4">
                    <p className="mb-2 text-sm text-slate-300">Episode progress</p>
                    <div className="flex flex-wrap gap-2">
                      {Array.from(
                        { length: item.totalEpisodes },
                        (_, index) => index + 1,
                      ).map((episode) => {
                        const isWatched = item.watchedEpisodes.includes(episode);
                        return (
                          <button
                            key={episode}
                            type="button"
                            disabled={busy}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleEpisodeProgress(item, episode);
                            }}
                            aria-label={`Mark through episode ${episode} of ${item.title}`}
                            aria-pressed={isWatched}
                            className={`grid h-9 min-w-9 place-items-center rounded-lg border px-2 text-sm font-semibold transition disabled:opacity-50 ${
                              isWatched
                                ? 'border-violet-500 bg-violet-500 text-white hover:bg-violet-600'
                                : 'border-slate-600/50 bg-card text-foreground hover:bg-muted'
                            }`}
                          >
                            {episode}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-xs text-slate-400">
                      Click an episode to mark through it. Marking a lower episode clears episodes after it.
                    </p>
                  </div>
                ) : expandedSeriesId === item.id && (item.totalEpisodes === null || item.totalEpisodes <= 0) ? (
                  <p className="mt-4 border-t border-slate-700/50 pt-4 text-sm text-slate-400">
                    Episode count is not set for this drama.
                  </p>
                ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

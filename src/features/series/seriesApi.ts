import { authFetch } from '../../lib/authFetch';
import type { Series, SeriesPayload, UserSeries } from './seriesTypes';

const BASE_URL = import.meta.env.VITE_API_URL;

const getErrorMessage = async (response: Response, fallback: string) => {
  const error = await response.json().catch(() => null) as { error?: string; message?: string } | null;
  return error?.error || error?.message || fallback;
};

const ensureSuccess = async (response: Response, fallback: string) => {
  if (!response.ok) {
    throw new Error(await getErrorMessage(response, fallback));
  }
};

export const seriesApi = {
  getSeries: async (): Promise<Series[]> => {
    const response = await fetch(`${BASE_URL}/series`);
    await ensureSuccess(response, 'Could not load series');
    return response.json();
  },

  getMySeries: async (): Promise<UserSeries[]> => {
    const response = await authFetch('/me/series');
    await ensureSuccess(response, 'Could not load your watchlist');
    return response.json();
  },

  setFavorite: async (seriesId: number, isFavorite: boolean): Promise<void> => {
    const response = await authFetch(`/me/series/${seriesId}/favorite`, {
      method: 'PUT',
      body: JSON.stringify({ isFavorite }),
    });
    await ensureSuccess(response, 'Could not update favorite');
  },

  setEpisodeWatched: async (
    seriesId: number,
    episodeNumber: number,
    watched: boolean,
  ): Promise<void> => {
    const response = await authFetch(
      `/me/series/${seriesId}/episodes/${episodeNumber}`,
      { method: watched ? 'PUT' : 'DELETE' },
    );
    await ensureSuccess(response, 'Could not update watched episodes');
  },

  setEpisodeProgress: async (
    seriesId: number,
    episodeNumber: number,
    watchedEpisodeNumbers: number[],
  ): Promise<void> => {
    const episodesToMark = Array.from(
      { length: episodeNumber },
      (_, index) => index + 1,
    ).filter((number) => !watchedEpisodeNumbers.includes(number));

    await Promise.all(
      episodesToMark.map((number) =>
        seriesApi.setEpisodeWatched(seriesId, number, true),
      ),
    );

    await Promise.all(
      watchedEpisodeNumbers
        .filter((number) => number > episodeNumber)
        .map((number) =>
          seriesApi.setEpisodeWatched(seriesId, number, false),
        ),
    );
  },

  setFinished: async (
    seriesId: number,
    isFinished: boolean,
  ): Promise<void> => {
    const response = await authFetch(`/me/series/${seriesId}/finished`, {
      method: 'PUT',
      body: JSON.stringify({ isFinished }),
    });
    await ensureSuccess(response, 'Could not update finished status');
  },

  createSeries: async (payload: SeriesPayload): Promise<Series> => {
    const response = await authFetch('/series', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await ensureSuccess(response, 'Could not create series');
    return response.json();
  },

  updateSeries: async (seriesId: number, payload: SeriesPayload): Promise<Series> => {
    const response = await authFetch(`/series/${seriesId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    await ensureSuccess(response, 'Could not update series');
    return response.json();
  },

  deleteSeries: async (seriesId: number): Promise<void> => {
    const response = await authFetch(`/series/${seriesId}`, { method: 'DELETE' });
    await ensureSuccess(response, 'Could not delete series');
  },
};

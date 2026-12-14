export interface Series {
  id: number;
  title: string;
  synopsis: string | null;
  releaseYear: number | null;
  totalEpisodes: number | null;
  posterUrl: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserSeries extends Series {
  isFavorite: boolean;
  watchedEpisodes: number[];
}

export interface SeriesPayload {
  title: string;
  synopsis: string | null;
  releaseYear: number | null;
  totalEpisodes: number | null;
  posterUrl: string | null;
}

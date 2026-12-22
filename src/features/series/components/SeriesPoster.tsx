import { useState } from 'react';

interface SeriesPosterProps {
  posterUrl: string | null;
  title: string;
  className: string;
  objectPosition?: string;
}

export function SeriesPoster({
  posterUrl,
  title,
  className,
  objectPosition,
}: SeriesPosterProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (!posterUrl || failedUrl === posterUrl) {
    return (
      <div
        role="img"
        aria-label={`${title} poster unavailable`}
        className={`flex items-center justify-center bg-slate-800 p-2 text-center text-xs text-slate-500 ${className}`}
      >
        No poster
      </div>
    );
  }

  return (
    <img
      src={posterUrl}
      alt={`${title} poster`}
      onError={() => setFailedUrl(posterUrl)}
      className={className}
      style={{ objectPosition }}
    />
  );
}

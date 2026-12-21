import { useEffect, useState, type FormEvent } from 'react';
import { seriesApi } from '../features/series/seriesApi';
import { SeriesPoster } from '../features/series/components/SeriesPoster';
import type { Series, SeriesPayload } from '../features/series/seriesTypes';

const emptyForm = {
  title: '',
  synopsis: '',
  releaseYear: '',
  totalEpisodes: '',
  posterUrl: '',
};

export function AdminSeriesPage() {
  const [series, setSeries] = useState<Series[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const loadSeries = async () => {
    setError('');
    try {
      setSeries(await seriesApi.getSeries());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load series');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    seriesApi.getSeries()
      .then((items) => {
        if (active) setSeries(items);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load series');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const clearForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setStatus('');
    const payload: SeriesPayload = {
      title: form.title.trim(),
      synopsis: form.synopsis.trim() || null,
      releaseYear: form.releaseYear ? Number(form.releaseYear) : null,
      totalEpisodes: form.totalEpisodes ? Number(form.totalEpisodes) : null,
      posterUrl: form.posterUrl.trim() || null,
    };

    try {
      if (editingId === null) {
        await seriesApi.createSeries(payload);
        setStatus('Series added.');
      } else {
        await seriesApi.updateSeries(editingId, payload);
        setStatus('Series updated.');
      }
      clearForm();
      await loadSeries();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save series');
    } finally {
      setBusy(false);
    }
  };

  const handleEdit = (item: Series) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      synopsis: item.synopsis ?? '',
      releaseYear: item.releaseYear?.toString() ?? '',
      totalEpisodes: item.totalEpisodes?.toString() ?? '',
      posterUrl: item.posterUrl ?? '',
    });
    setStatus('');
  };

  const handleDelete = async (item: Series) => {
    if (!window.confirm(`Delete "${item.title}"? This also deletes users' saved progress for this series.`)) return;
    setBusy(true);
    setError('');
    setStatus('');
    try {
      await seriesApi.deleteSeries(item.id);
      if (editingId === item.id) clearForm();
      setStatus('Series deleted.');
      await loadSeries();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete series');
    } finally {
      setBusy(false);
    }
  };

  const updateField = (field: keyof typeof emptyForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <section className="mx-auto max-w-[980px]">
      <span className="text-[11px] font-bold tracking-[0.13em] text-violet-300">ADMIN ONLY</span>
      <h1 className="my-4 text-4xl font-extrabold tracking-[-0.06em] text-white sm:text-5xl">Manage series</h1>
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      {status && <p role="status" className="mb-4 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-300">{status}</p>}

      <form onSubmit={handleSubmit} className="grid gap-3 rounded-2xl border border-slate-700/50 bg-slate-900/70 p-5 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-slate-300 sm:col-span-2">
          Title
          <input required value={form.title} onChange={(event) => updateField('title', event.target.value)} className="rounded-lg border border-slate-600/50 bg-slate-950 px-3 py-2 text-white" />
        </label>
        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Release year
          <input type="number" min="1800" max="3000" value={form.releaseYear} onChange={(event) => updateField('releaseYear', event.target.value)} className="rounded-lg border border-slate-600/50 bg-slate-950 px-3 py-2 text-white" />
        </label>
        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Total episodes
          <input type="number" min="1" value={form.totalEpisodes} onChange={(event) => updateField('totalEpisodes', event.target.value)} className="rounded-lg border border-slate-600/50 bg-slate-950 px-3 py-2 text-white" />
        </label>
        <label className="flex flex-col gap-1 text-sm text-slate-300 sm:col-span-2">
          Synopsis
          <textarea rows={3} value={form.synopsis} onChange={(event) => updateField('synopsis', event.target.value)} className="rounded-lg border border-slate-600/50 bg-slate-950 px-3 py-2 text-white" />
        </label>
        <div className="flex flex-col gap-3 text-sm text-slate-300 sm:col-span-2">
          <label htmlFor="poster-url">Poster image URL</label>
          <div className="flex flex-wrap gap-2">
            <input id="poster-url" type="url" value={form.posterUrl} onChange={(event) => updateField('posterUrl', event.target.value)} className="min-w-0 flex-1 rounded-lg border border-slate-600/50 bg-slate-950 px-3 py-2 text-white" />
            <button type="button" disabled={busy || !form.posterUrl} onClick={() => updateField('posterUrl', '')} className="rounded-lg border border-slate-600/50 px-3 py-2 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-50">
              Remove image
            </button>
          </div>
          <div>
            <p className="mb-2 text-xs text-slate-500">Preview</p>
            <SeriesPoster posterUrl={form.posterUrl.trim() || null} title={form.title.trim() || 'Drama'} className="h-40 w-28 rounded-lg object-cover" />
          </div>
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <button type="submit" disabled={busy} className="rounded-xl bg-violet-500 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-600 disabled:opacity-50">
            {busy ? 'Saving...' : editingId === null ? 'Add series' : 'Save changes'}
          </button>
          {editingId !== null && <button type="button" onClick={clearForm} className="rounded-xl border border-slate-600/50 px-4 py-2 text-sm text-slate-300 hover:bg-white/5">Cancel</button>}
        </div>
      </form>

      <h2 className="mb-3 mt-8 text-xl font-semibold text-white">Current series</h2>
      {loading ? <p className="text-slate-400">Loading series...</p> : (
        <div className="grid gap-3">
          {series.map((item) => (
            <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700/50 bg-slate-900/70 p-4">
              <div>
                <h3 className="font-semibold text-white">{item.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{item.releaseYear ?? 'Year unknown'}{item.totalEpisodes ? ` · ${item.totalEpisodes} episodes` : ''}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" disabled={busy} onClick={() => handleEdit(item)} className="rounded-lg border border-slate-600/50 px-3 py-2 text-sm text-slate-200 hover:bg-white/5 disabled:opacity-50">Edit</button>
                <button type="button" disabled={busy} onClick={() => handleDelete(item)} className="rounded-lg border border-red-500/40 px-3 py-2 text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-50">Delete</button>
              </div>
            </article>
          ))}
          {series.length === 0 && <p className="text-slate-400">No series have been added yet.</p>}
        </div>
      )}
    </section>
  );
}

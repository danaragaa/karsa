import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { BottomSheet } from '../clay/BottomSheet';
import { fetchProviderModels } from '../../utils/ai/ai-client';
import type { AiProviderProfile } from '../../utils/ai/ai-types';

interface ModelPickerSheetProps {
  profile: AiProviderProfile;
  onPick: (id: string) => void;
  onClose: () => void;
}

export function ModelPickerSheet({ profile, onPick, onClose }: ModelPickerSheetProps) {
  const [models, setModels] = useState<Awaited<ReturnType<typeof fetchProviderModels>>['models']>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [manualId, setManualId] = useState(profile.model);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let current = true;
    void fetchProviderModels(profile).then(result => {
      if (!current) return;
      setModels(result.models);
      setError(result.error?.message ?? '');
    }).finally(() => {
      if (current) setLoading(false);
    });
    return () => { current = false; };
  }, [profile, reload]);

  const handleReload = () => {
    setError('');
    setLoading(true);
    setReload(value => value + 1);
  };

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return models.filter(model => (model.label + ' ' + model.id).toLocaleLowerCase().includes(term));
  }, [models, query]);
  const visible = filtered.slice(0, 80);
  const manualChoice = query.trim() || manualId.trim();

  return (
    <BottomSheet ariaLabel="Pilih model AI" title="Pilih Model" desktopSize="lg" onClose={onClose}>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-(--text-primary)">Cari nama atau ID model</span>
        <span className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-(--text-muted)" />
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Cari nama atau ID model..."
            className="reading-surface min-h-11 w-full rounded-2xl pl-10 pr-3.5 text-sm text-(--text-primary) focus:outline-none focus:ring-2 focus:ring-(--accent-primary)"
          />
        </span>
      </label>

      <button
        type="button"
        disabled={loading}
        onClick={handleReload}
        className="clay-btn min-h-11 w-full rounded-2xl px-4 text-sm font-semibold text-(--text-primary) inline-flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        {loading ? 'Memuat model...' : 'Muat ulang model'}
      </button>

      {error && <p role="status" className="rounded-2xl border border-(--border-reading) p-3 text-sm leading-relaxed text-(--text-muted) wrap-break-word">{error}</p>}
      {!loading && !error && models.length === 0 && (
        <p className="rounded-2xl border border-(--border-reading) p-3 text-sm leading-relaxed text-(--text-muted)">
          Provider belum menyediakan daftar model. Gunakan ID model manual di bawah.
        </p>
      )}
      {filtered.length > 80 && (
        <p className="text-xs leading-relaxed text-(--text-muted)">
          Menampilkan 80 dari {filtered.length} model — ketik kata kunci untuk menyaring.
        </p>
      )}
      {filtered.length === 0 && query.trim() && (
        <p className="text-sm text-(--text-muted)">Tidak ada model yang cocok. ID tetap bisa dimasukkan manual.</p>
      )}

      <div className="max-h-64 lg:max-h-72 overflow-y-auto no-scrollbar flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-2.5">
        {visible.map(model => (
          <button
            type="button"
            key={model.id}
            onClick={() => onPick(model.id)}
            className="clay-btn min-h-11 w-full rounded-2xl px-3.5 py-2 text-left text-(--text-primary) flex flex-col gap-0.5"
          >
            <span className="text-sm font-semibold wrap-break-word">{model.label}</span>
            <span className="text-xs text-(--text-muted) wrap-break-word">{model.id}</span>
          </button>
        ))}
      </div>

      <div className="reading-surface rounded-3xl border-(--border-reading) p-3.5 flex flex-col gap-2.5">
        <label htmlFor="manual-model-id" className="text-sm font-semibold text-(--text-primary)">ID Model Manual</label>
        <input
          id="manual-model-id"
          value={manualId}
          onChange={event => setManualId(event.target.value)}
          placeholder="Ketik ID model"
          className="min-h-11 w-full rounded-2xl border border-(--border-reading) bg-(--bg-reading) px-3.5 text-sm text-(--text-primary) focus:outline-none focus:ring-2 focus:ring-(--accent-primary)"
        />
        <button
          type="button"
          disabled={!manualChoice}
          onClick={() => onPick(manualChoice)}
          className="clay-accent min-h-11 w-full rounded-2xl px-3.5 text-sm font-semibold text-white disabled:opacity-50 wrap-break-word"
        >
          Gunakan “{manualChoice || 'ID model'}” sebagai ID model manual
        </button>
      </div>
    </BottomSheet>
  );
}

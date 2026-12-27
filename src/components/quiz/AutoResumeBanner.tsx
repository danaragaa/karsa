import { RotateCcw, X } from 'lucide-react';

interface AutoResumeBannerProps {
  onRestartFresh: () => void;
  onDismiss: () => void;
}

export function AutoResumeBanner({ onRestartFresh, onDismiss }: AutoResumeBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-(--accent-primary)/35 bg-(--bg-reading) px-3.5 py-2 flex flex-wrap items-center justify-between gap-2"
    >
      <span className="text-xs font-semibold text-(--text-primary) wrap-break-word">
        Draf terakhir dipulihkan
      </span>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onRestartFresh}
          className="clay-btn min-h-11 px-3 rounded-xl text-xs font-bold text-(--accent-primary) inline-flex items-center gap-1.5"
        >
          <RotateCcw size={13} strokeWidth={2.2} />
          <span>Mulai dari Awal</span>
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup pemberitahuan draf"
          className="clay-btn min-h-11 min-w-11 rounded-xl flex items-center justify-center text-(--text-muted)"
        >
          <X size={15} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}

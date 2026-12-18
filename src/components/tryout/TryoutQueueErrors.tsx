import { AlertCircle, ClipboardPaste, RotateCw, X } from 'lucide-react';
import type { TryoutApiError } from '../../hooks/useTryoutBuilderQueue';
import type { SubtestCode } from '../../types/snbt';

interface TryoutQueueErrorsProps {
  errors: TryoutApiError[];
  isBusy: boolean;
  onRetrySlot: (subtest: SubtestCode) => void;
  onOpenManualSlot: (subtest: SubtestCode) => void;
  onDismiss: (subtest: SubtestCode) => void;
}

export function TryoutQueueErrors({
  errors,
  isBusy,
  onRetrySlot,
  onOpenManualSlot,
  onDismiss,
}: TryoutQueueErrorsProps) {
  if (errors.length === 0) return null;

  return (
    <section className="flex flex-col gap-2.5" aria-label="Kendala antrean AI">
      {errors.map((err) => (
        <div
          key={err.subtest}
          className="clay-card p-4 border border-(--fb-wrong-border)/40 flex flex-col gap-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 text-xs text-[#DC2626] font-medium min-w-0">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span className="wrap-break-word">
                <strong>{err.subtest}:</strong> {err.message}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(err.subtest)}
              aria-label={`Tutup pesan kendala ${err.subtest}`}
              className="clay-pill min-h-11 min-w-11 rounded-full flex items-center justify-center text-[#7B84A6] shrink-0"
            >
              <X size={14} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onRetrySlot(err.subtest)}
              className="clay-btn min-h-11 py-2 px-3 text-xs font-semibold text-[#5D6BFF] inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <RotateCw size={14} />
              Coba Lagi {err.subtest}
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onOpenManualSlot(err.subtest)}
              className="clay-btn min-h-11 py-2 px-3 text-xs font-semibold text-[#1D2042] inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <ClipboardPaste size={14} />
              Isi Manual
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}

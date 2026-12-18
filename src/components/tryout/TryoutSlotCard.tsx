import { CheckCircle2, ClipboardPaste, Loader2, Sparkles, Trash2 } from 'lucide-react';
import type { TryoutSlot } from '../../types/tryout';
import { computeNextSlotBatch } from '../../utils/tryout-presets';

interface TryoutSlotCardProps {
  slot: TryoutSlot;
  isGeneratingThis: boolean;
  isAnyBusy: boolean;
  onGenerateBatchApi: () => void;
  onOpenManualModal: () => void;
  onClearSlot: () => void;
}

function formatSlotMinutes(seconds: number): string {
  const mins = seconds / 60;
  return Number.isInteger(mins) ? `${mins} mnt` : `${mins.toFixed(1).replace('.', ',')} mnt`;
}

export function TryoutSlotCard({
  slot,
  isGeneratingThis,
  isAnyBusy,
  onGenerateBatchApi,
  onOpenManualModal,
  onClearSlot,
}: TryoutSlotCardProps) {
  const filled = slot.questions.length;
  const isFull = filled >= slot.targetCount;
  const pct = Math.min(100, Math.round((filled / slot.targetCount) * 100));
  const nextBatch = computeNextSlotBatch(slot);

  return (
    <article className="clay-card p-4 flex flex-col gap-3" aria-label={`Slot ${slot.subtest}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="clay-inset px-2.5 py-0.5 rounded-lg text-xs font-bold text-[#5D6BFF]">
              {slot.subtest}
            </span>
            <span className="text-xs font-medium text-[#7B84A6] tabular-nums">
              {formatSlotMinutes(slot.durationSeconds)} · est. 2026
            </span>
          </div>
          <h2 className="mt-1 text-sm font-semibold text-[#1D2042] wrap-break-word">
            {slot.subtest === 'LIP' ? `${slot.name} (Sebelumnya LBI)` : slot.name}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isFull && <CheckCircle2 size={16} className="text-[#16A34A]" />}
          <span
            className={`text-xs font-bold tabular-nums ${
              isFull ? 'text-[#16A34A]' : 'text-[#1D2042]'
            }`}
          >
            {filled}/{slot.targetCount}
          </span>
        </div>
      </div>

      <div className="clay-inset h-2 w-full rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isFull ? 'bg-[#16A34A]' : 'bg-[#5D6BFF]'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {nextBatch?.subBlockFocus && (
        <p className="text-[11px] font-medium text-[#5D6BFF] bg-[#EEF1FF] px-2.5 py-1 rounded-lg self-start">
          Bagian berikutnya: {nextBatch.subBlockFocus} ({nextBatch.count} soal)
        </p>
      )}

      {isGeneratingThis ? (
        <div className="reading-surface px-3 py-2.5 flex items-center gap-2 text-xs font-medium text-[#5D6BFF]">
          <Loader2 size={14} className="animate-spin shrink-0" />
          Menyiapkan soal {slot.subtest} lewat AI…
        </div>
      ) : (
        <div className="flex items-center gap-2">
          {nextBatch && (
            <>
              <button
                type="button"
                disabled={isAnyBusy}
                onClick={onGenerateBatchApi}
                className="clay-btn shrink-0 py-2.5 px-3 text-xs font-semibold text-[#5D6BFF] flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Sparkles size={13} strokeWidth={2} />
                +{nextBatch.count} AI
              </button>
              <button
                type="button"
                disabled={isAnyBusy}
                onClick={onOpenManualModal}
                className="clay-btn flex-1 py-2.5 px-2.5 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-50"
              >
                <ClipboardPaste size={13} strokeWidth={2} />
                Masukkan Banyak Soal
              </button>
            </>
          )}

          {filled > 0 && (
            <button
              type="button"
              disabled={isAnyBusy}
              onClick={onClearSlot}
              aria-label={`Kosongkan slot ${slot.subtest}`}
              className="clay-btn w-9 h-9 rounded-full flex items-center justify-center text-[#7B84A6] active:text-[#DC2626] disabled:opacity-40 shrink-0"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      )}
    </article>
  );
}

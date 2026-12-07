import { useState } from 'react';
import { ChevronRight, Clock, Trash2 } from 'lucide-react';
import type { QuizSessionRecord } from '../../types/snbt';
import { formatDuration } from '../../utils/session-stats';

interface HistorySessionCardProps {
  session: QuizSessionRecord;
  onOpen: () => void;
  onDelete: () => void;
}

function formatSessionDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getModeLabel(mode: QuizSessionRecord['mode']): string {
  if (mode === 'simulation') return 'Simulasi';
  if (mode === 'error_bank') return 'Ulasan Soal';
  return 'Latihan';
}

export function HistorySessionCard({
  session,
  onOpen,
  onDelete,
}: HistorySessionCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const accuracyPct =
    session.totalQuestions > 0
      ? Math.round((session.correctCount / session.totalQuestions) * 100)
      : 0;
  const totalSeconds = session.attempts.reduce(
    (sum, item) => sum + (Number.isFinite(item.timeSpentSeconds) ? Math.max(0, item.timeSpentSeconds) : 0),
    0,
  );
  const modeClass =
    session.mode === 'simulation'
      ? 'bg-[#EEF1FF] text-[#5D6BFF]'
      : session.mode === 'error_bank'
        ? 'bg-[#FEF3C7] text-[#D97706]'
        : 'bg-[#DCFCE7] text-[#16A34A]';

  return (
    <article className="clay-card p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="flex-1 min-w-0 text-left flex flex-col gap-1"
        >
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold ${modeClass}`}>
              {getModeLabel(session.mode)}
            </span>
            <span className="text-[11px] text-[#7B84A6]">
              {formatSessionDate(session.completedAt)}
            </span>
          </div>
          <h2 className="text-sm font-semibold text-[#1D2042] truncate">
            {session.packageTitle}
          </h2>
        </button>

        {!confirmingDelete && (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            aria-label={`Hapus sesi ${session.packageTitle}`}
            className="clay-btn w-9 h-9 rounded-full flex items-center justify-center text-[#7B84A6] active:text-[#DC2626] shrink-0"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {confirmingDelete ? (
        <div className="bg-[#FEE2E2] px-3 py-2.5 rounded-xl flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#DC2626]">Hapus riwayat ini?</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="clay-btn px-2.5 py-1 text-xs font-semibold text-[#1D2042]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="bg-[#DC2626] text-white px-2.5 py-1 rounded-xl text-xs font-semibold"
            >
              Hapus
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={onOpen}
          className="reading-surface px-3 py-2 flex items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-3 tabular-nums">
            <span className="font-bold text-[#1D2042]">
              {session.correctCount}/{session.totalQuestions} ({accuracyPct}%)
            </span>
            <span className="text-[#7B84A6] inline-flex items-center gap-1">
              <Clock size={12} />
              {formatDuration(totalSeconds)}
            </span>
          </div>
          <ChevronRight size={15} className="text-[#7B84A6]" />
        </button>
      )}
    </article>
  );
}

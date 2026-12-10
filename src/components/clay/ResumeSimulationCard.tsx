import { Clock, Play, Trash2 } from 'lucide-react';
import type { SimulationDraftRecord } from '../../types/tryout';
import { formatTimer } from '../../utils/session-stats';

interface ResumeSimulationCardProps {
  draft: SimulationDraftRecord;
  onResume: (href: string) => void;
  onDiscard: () => void;
}

export function ResumeSimulationCard({
  draft,
  onResume,
  onDiscard,
}: ResumeSimulationCardProps) {
  const handleResume = () => {
    const params = new URLSearchParams({
      packageId: draft.packageId,
      mode: 'simulation',
      resume: '1',
    });
    if (draft.subtestFilter) {
      params.set('subtest', draft.subtestFilter);
    }
    if (draft.strictPu) {
      params.set('strictPu', '1');
    }
    onResume(`/quiz?${params.toString()}`);
  };

  return (
    <section
      className="col-span-2 clay-card p-4 flex flex-col gap-3"
      aria-label="Lanjutkan simulasi tersimpan"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#5D6BFF]">
            Simulasi Belum Selesai
          </span>
          <h2 className="text-sm font-semibold text-[#1D2042] truncate">
            {draft.packageTitle}
          </h2>
        </div>
        <span className="clay-inset px-2.5 py-1 text-xs font-semibold text-[#1D2042] inline-flex items-center gap-1 tabular-nums shrink-0">
          <Clock size={13} strokeWidth={1.75} className="text-[#5D6BFF]" />
          {formatTimer(draft.remainingSeconds)}
        </span>
      </div>

      <p className="text-xs text-[#7B84A6] tabular-nums">
        {draft.strictPu ? 'Blok' : 'Subtes'} {draft.subtestIndex + 1}/{draft.totalSubtests} ·{' '}
        {draft.answeredCount}/{draft.totalQuestions} soal terjawab
      </p>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleResume}
          className="clay-accent min-h-11 min-w-11 flex-1 py-2.5 px-4 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
        >
          <Play size={14} strokeWidth={2} />
          Lanjutkan Simulasi
        </button>
        <button
          type="button"
          onClick={onDiscard}
          aria-label="Hapus simulasi tertunda"
          className="clay-btn min-h-11 min-w-11 px-3.5 py-2.5 text-xs font-semibold text-[#DC2626] inline-flex items-center justify-center gap-1 shrink-0"
        >
          <Trash2 size={14} strokeWidth={1.75} />
          Hapus
        </button>
      </div>
    </section>
  );
}

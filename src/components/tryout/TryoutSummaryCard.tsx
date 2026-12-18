import { Play } from 'lucide-react';

interface TryoutSummaryCardProps {
  filledQuestions: number;
  targetQuestions: number;
  activeDurationSeconds: number;
  isPartialReady: boolean;
  isComplete: boolean;
  isBusy: boolean;
  finalizing?: boolean;
  queueStatus: string | null;
  onStartSimulation: () => void;
}

function formatTotalMinutes(seconds: number): string {
  const mins = seconds / 60;
  return Number.isInteger(mins) ? `${mins} menit` : `${mins.toFixed(1).replace('.', ',')} menit`;
}

export function TryoutSummaryCard({
  filledQuestions,
  targetQuestions,
  activeDurationSeconds,
  isPartialReady,
  isComplete,
  isBusy,
  finalizing = false,
  queueStatus,
  onStartSimulation,
}: TryoutSummaryCardProps) {
  const pct = targetQuestions > 0 ? Math.min(100, Math.round((filledQuestions / targetQuestions) * 100)) : 0;
  const canStart = filledQuestions > 0 && !isBusy;

  return (
    <section className="clay-accent rounded-3xl p-5 text-white flex flex-col gap-3" aria-label="Ringkasan susunan Try Out">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-white/95">Kelengkapan Soal</span>
        <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold text-white tabular-nums shrink-0">
          {formatTotalMinutes(activeDurationSeconds)}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs text-white/90 tabular-nums">
          <span>Total soal terisi</span>
          <span className="font-semibold">{filledQuestions} / {targetQuestions} soal ({pct}%)</span>
        </div>
        <div className="bg-white/25 h-2.5 w-full rounded-full overflow-hidden">
          <div className="bg-white h-full rounded-full transition-all duration-300" style={{ width: `${Math.max(pct > 0 ? 4 : 0, pct)}%` }} />
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-white/90">
        {isPartialReady
          ? `Simulasi parsial: ${filledQuestions}/${targetQuestions} soal terisi — durasi dihitung proporsional dari estimasi acuan 2026.`
          : 'Total resmi 2027 adalah 195 menit (160 soal); rincian menit per subtes memakai estimasi acuan 2026.'}
      </p>

      {queueStatus && <p className="text-xs text-white/95 bg-white/15 rounded-xl px-3 py-2 font-medium">{queueStatus}</p>}

      <button
        type="button"
        disabled={!canStart}
        onClick={onStartSimulation}
        className="flex clay-btn-hero min-h-11 w-full py-2.5 px-4 text-xs font-semibold text-white items-center justify-center gap-1.5 disabled:opacity-50"
      >
        <Play size={14} strokeWidth={2.2} />
        {finalizing
          ? 'Menyimpan Try Out…'
          : isComplete
            ? 'Simpan & Mulai Try Out'
            : filledQuestions > 0
              ? `Mulai Simulasi Parsial (${filledQuestions} Soal)`
              : 'Isi Minimal 1 Soal Dulu'}
      </button>
    </section>
  );
}

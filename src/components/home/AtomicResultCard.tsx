import { ArrowRight, CheckCircle2, Flame } from 'lucide-react';

interface AtomicResultCardProps {
  correctCount: number;
  totalQuestions: number;
  totalVotes: number;
  onWinToday: () => void;
  onPlayMore: () => void;
}

export function AtomicResultCard({
  correctCount,
  totalQuestions,
  totalVotes,
  onWinToday,
  onPlayMore,
}: AtomicResultCardProps) {
  return (
    <section
      className="clay-card rounded-3xl p-4 flex flex-col gap-3"
      aria-label="Langkah setelah Misi 2 Menit"
    >
      <div className="flex items-start gap-2.5">
        <span className="clay-feedback-correct w-9 h-9 rounded-2xl flex items-center justify-center shrink-0">
          <CheckCircle2 size={18} strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-[#1D2042]">
            Kehadiran Hari Ini Tercatat ({totalVotes} hari)
          </h2>
          <p className="text-xs text-[#7B84A6] leading-relaxed mt-0.5 tabular-nums">
            {correctCount}/{totalQuestions} benar · Satu langkah kecil hari ini tetap lebih kuat dari nol.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onWinToday}
          className="clay-accent min-h-11 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white flex items-center justify-center gap-1.5"
        >
          <span>Cukup, Aku Menang Hari Ini</span>
          <ArrowRight size={15} strokeWidth={2} />
        </button>

        <button
          type="button"
          onClick={onPlayMore}
          className="clay-btn min-h-11 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#1D2042] flex items-center justify-center gap-1.5"
        >
          <Flame size={15} strokeWidth={2} className="text-[#5D6BFF]" />
          <span>Gas 3 Soal Lagi</span>
        </button>
      </div>
    </section>
  );
}

import { ChevronLeft, ChevronRight, Flag } from 'lucide-react';
import type { QuizSessionRecord } from '../../types/snbt';

interface QuizActionFooterProps {
  mode: QuizSessionRecord['mode'];
  isFirst: boolean;
  isLastItem: boolean;
  isLastSection: boolean;
  canCheck: boolean;
  isCurrentChecked: boolean;
  isDoubtful: boolean;
  onCheck: () => void;
  onToggleDoubt: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function QuizActionFooter({
  mode,
  isFirst,
  isLastItem,
  isLastSection,
  canCheck,
  isCurrentChecked,
  isDoubtful,
  onCheck,
  onToggleDoubt,
  onPrev,
  onNext,
}: QuizActionFooterProps) {
  const isSimulation = mode === 'simulation';
  const nextLabel = isLastItem
    ? isSimulation
      ? isLastSection
        ? 'Kumpulkan'
        : 'Lanjut'
      : 'Selesai'
    : 'Berikutnya';

  const nextAriaLabel = isLastItem
    ? isSimulation
      ? isLastSection
        ? 'Kumpulkan simulasi'
        : 'Lanjut ke subtes berikutnya'
      : 'Selesaikan sesi latihan'
    : 'Soal berikutnya';

  const highlightNext =
    (!isSimulation && isCurrentChecked) || (isSimulation && isLastItem);

  return (
    <>
      {!isSimulation && !isCurrentChecked && (
        <button
          type="button"
          disabled={!canCheck}
          aria-label="Cek jawaban soal ini"
          onClick={onCheck}
          className="clay-accent w-full min-h-11 py-3 px-5 text-[15px] font-semibold text-white disabled:opacity-45 disabled:pointer-events-none"
        >
          Cek Jawaban
        </button>
      )}

      <footer className="mt-auto pt-2 flex items-center gap-1.5 w-full min-w-0">
        <button
          type="button"
          disabled={isFirst}
          aria-label="Soal sebelumnya"
          onClick={onPrev}
          className="clay-btn flex-1 min-w-0 min-h-11 px-2 flex items-center justify-center gap-0.5 text-[11px] sm:text-xs font-semibold text-[#1D2042] disabled:opacity-40"
        >
          <ChevronLeft size={14} strokeWidth={2} className="shrink-0" />
          <span className="truncate">Sebelumnya</span>
        </button>

        <button
          type="button"
          aria-pressed={isDoubtful}
          aria-label={isDoubtful ? 'Batalkan tanda ragu-ragu' : 'Tandai ragu-ragu'}
          onClick={onToggleDoubt}
          className={`min-h-11 px-2.5 rounded-2xl shrink-0 flex items-center justify-center gap-1 text-[11px] sm:text-xs font-semibold whitespace-nowrap ${
            isDoubtful ? 'clay-feedback-doubt' : 'clay-btn text-[#1D2042]'
          }`}
        >
          <Flag
            size={13}
            strokeWidth={2}
            className={`shrink-0 ${isDoubtful ? 'fill-current' : ''}`}
          />
          <span>Ragu-ragu</span>
        </button>

        <button
          type="button"
          disabled={!isSimulation && isLastItem && !isCurrentChecked}
          aria-label={nextAriaLabel}
          onClick={onNext}
          className={`flex-1 min-w-0 min-h-11 px-2 flex items-center justify-center gap-0.5 text-[11px] sm:text-xs font-semibold disabled:opacity-40 ${
            highlightNext ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
          }`}
        >
          <span className="truncate">{nextLabel}</span>
          <ChevronRight size={14} strokeWidth={2} className="shrink-0" />
        </button>
      </footer>
    </>
  );
}

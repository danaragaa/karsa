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

  const highlightNext =
    (!isSimulation && isCurrentChecked) || (isSimulation && isLastItem);

  return (
    <>
      {!isSimulation && !isCurrentChecked && (
        <button
          type="button"
          disabled={!canCheck}
          onClick={onCheck}
          className="clay-accent w-full min-h-[46px] py-3 px-5 text-[15px] font-semibold text-white disabled:opacity-45 disabled:pointer-events-none"
        >
          Cek Jawaban
        </button>
      )}

      <footer className="mt-auto pt-2 flex items-center gap-1.5">
        <button
          type="button"
          disabled={isFirst}
          onClick={onPrev}
          className="clay-btn flex-1 min-h-[44px] px-2.5 flex items-center justify-center gap-1 text-xs font-semibold text-[#1D2042] whitespace-nowrap disabled:opacity-40"
        >
          <ChevronLeft size={15} strokeWidth={2} className="shrink-0" />
          Sebelumnya
        </button>

        <button
          type="button"
          aria-pressed={isDoubtful}
          aria-label={isDoubtful ? 'Batalkan tanda ragu-ragu' : 'Tandai ragu-ragu'}
          onClick={onToggleDoubt}
          className={`min-h-[44px] px-3 rounded-2xl shrink-0 flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
            isDoubtful ? 'clay-feedback-doubt' : 'clay-btn text-[#1D2042]'
          }`}
        >
          <Flag
            size={14}
            strokeWidth={2}
            className={`shrink-0 ${isDoubtful ? 'fill-current' : ''}`}
          />
          Ragu-ragu
        </button>

        <button
          type="button"
          disabled={!isSimulation && isLastItem && !isCurrentChecked}
          onClick={onNext}
          className={`flex-1 min-h-[44px] px-2.5 flex items-center justify-center gap-1 text-xs font-semibold whitespace-nowrap disabled:opacity-40 ${
            highlightNext ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
          }`}
        >
          {nextLabel}
          <ChevronRight size={15} strokeWidth={2} className="shrink-0" />
        </button>
      </footer>
    </>
  );
}

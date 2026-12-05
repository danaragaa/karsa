import { ChevronLeft, ChevronRight, Flag } from 'lucide-react';

interface QuizActionFooterProps {
  mode: 'practice' | 'simulation';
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
  const nextLabel = isLastItem
    ? mode === 'simulation'
      ? isLastSection
        ? 'Kumpulkan'
        : 'Subtes Berikutnya'
      : 'Selesai'
    : 'Soal Berikutnya';

  const highlightNext =
    (mode === 'practice' && isCurrentChecked) ||
    (mode === 'simulation' && isLastItem);

  return (
    <>
      {mode === 'practice' ? (
        !isCurrentChecked && (
          <button
            type="button"
            disabled={!canCheck}
            onClick={onCheck}
            className="clay-accent w-full py-3 px-5 text-[15px] font-semibold text-white disabled:opacity-45 disabled:pointer-events-none"
          >
            Cek Jawaban
          </button>
        )
      ) : (
        <button
          type="button"
          aria-pressed={isDoubtful}
          onClick={onToggleDoubt}
          className={`w-full py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-semibold ${
            isDoubtful ? 'clay-feedback-doubt' : 'clay-btn text-[#1D2042]'
          }`}
        >
          <Flag size={18} strokeWidth={1.75} />
          {isDoubtful ? 'Ditandai ragu-ragu' : 'Tandai ragu-ragu'}
        </button>
      )}

      <footer className="mt-auto pt-2 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={isFirst}
          onClick={onPrev}
          className="clay-btn py-3 px-4 flex items-center justify-center gap-2 text-sm font-semibold text-[#1D2042] disabled:opacity-40"
        >
          <ChevronLeft size={18} strokeWidth={1.75} />
          Sebelumnya
        </button>
        <button
          type="button"
          disabled={mode === 'practice' && isLastItem && !isCurrentChecked}
          onClick={onNext}
          className={`py-3 px-4 flex items-center justify-center gap-2 text-sm font-semibold disabled:opacity-40 ${
            highlightNext ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
          }`}
        >
          {nextLabel}
          <ChevronRight size={18} strokeWidth={1.75} />
        </button>
      </footer>
    </>
  );
}

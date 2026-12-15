import { ChevronLeft, ChevronRight, Flag } from 'lucide-react';

interface DesktopCbtFooterProps {
  isSimulation: boolean;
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

export function DesktopCbtFooter({
  isSimulation,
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
}: DesktopCbtFooterProps) {
  const nextLabel = !isLastItem
    ? 'Soal Berikutnya'
    : isSimulation
      ? isLastSection
        ? 'Kumpulkan'
        : 'Selesai Subtes'
      : 'Selesai';

  const highlightNext = (!isSimulation && isCurrentChecked) || (isSimulation && isLastItem);

  return (
    <footer className="clay-card rounded-3xl px-4 py-3 flex flex-col gap-2 shrink-0">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={isFirst}
          onClick={onPrev}
          className="clay-btn min-h-11 px-4 rounded-2xl inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D2042] disabled:opacity-40"
        >
          <ChevronLeft size={16} strokeWidth={2.1} />
          <span>Soal Sebelumnya</span>
        </button>

        <div className="flex items-center gap-2.5">
          {!isSimulation && !isCurrentChecked && (
            <button
              type="button"
              disabled={!canCheck}
              onClick={onCheck}
              className="clay-accent min-h-11 px-5 rounded-2xl text-sm font-semibold text-white disabled:opacity-45 disabled:pointer-events-none"
            >
              Cek Jawaban
            </button>
          )}
          <button
            type="button"
            aria-pressed={isDoubtful}
            aria-label={isDoubtful ? 'Batalkan tanda ragu-ragu' : 'Tandai ragu-ragu'}
            onClick={onToggleDoubt}
            className={`min-h-11 px-5 rounded-2xl inline-flex items-center gap-2 text-sm font-semibold ${
              isDoubtful
                ? 'clay-feedback-doubt font-bold'
                : 'clay-btn border border-(--fb-doubt-border) text-(--fb-doubt-text)'
            }`}
          >
            <Flag size={15} strokeWidth={2.1} className={isDoubtful ? 'fill-current' : ''} />
            <span>Ragu-ragu</span>
          </button>
        </div>

        <button
          type="button"
          disabled={!isSimulation && isLastItem && !isCurrentChecked}
          onClick={onNext}
          className={`min-h-11 px-4 rounded-2xl inline-flex items-center gap-1.5 text-sm font-semibold disabled:opacity-40 ${
            highlightNext ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
          }`}
        >
          <span>{nextLabel}</span>
          <ChevronRight size={16} strokeWidth={2.1} />
        </button>
      </div>

      <p className="text-[11px] font-medium text-(--text-muted) text-center">
        [A–E / 1–5] Pilih · [←/→] Navigasi · [R] Ragu-ragu
      </p>
    </footer>
  );
}

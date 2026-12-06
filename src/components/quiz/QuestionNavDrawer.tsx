import type { Question, SubtestCode, UserAnswer } from '../../types/snbt';
import { isAnswerComplete } from '../../utils/quiz-evaluator';
import { BottomSheet } from '../clay/BottomSheet';

interface QuestionNavDrawerProps {
  isSimulation: boolean;
  subtestCode: SubtestCode;
  subtestName: string;
  sectionStepLabel: string;
  questions: Question[];
  currentIndex: number;
  answers: Record<string, UserAnswer>;
  doubtful: Record<string, boolean>;
  isLastSection: boolean;
  onSelectIndex: (idx: number) => void;
  onRequestAdvance?: () => void;
  onClose: () => void;
}

export function QuestionNavDrawer({
  isSimulation,
  subtestCode,
  subtestName,
  sectionStepLabel,
  questions,
  currentIndex,
  answers,
  doubtful,
  isLastSection,
  onSelectIndex,
  onRequestAdvance,
  onClose,
}: QuestionNavDrawerProps) {
  const answeredCount = questions.filter((q) =>
    isAnswerComplete(q, answers[q.id] ?? null),
  ).length;
  const doubtfulCount = questions.filter((q) => Boolean(doubtful[q.id])).length;
  const emptyCount = questions.length - answeredCount;

  const ctaLabel = isSimulation
    ? isLastSection
      ? 'Kumpulkan Simulasi'
      : 'Lanjut Subtes Berikutnya'
    : 'Selesaikan Sesi';

  return (
    <BottomSheet
      ariaLabel="Navigasi nomor soal"
      title={`${subtestCode} · ${subtestName}`}
      subtitle={sectionStepLabel}
      onClose={onClose}
    >
      <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
        <div className="clay-inset px-2 py-2 flex flex-col gap-0.5">
          <span className="text-[11px] font-medium text-[#7B84A6]">Dijawab</span>
          <span className="text-sm font-bold text-[#5D6BFF]">{answeredCount}</span>
        </div>
        <div
          className={`px-2 py-2 rounded-[18px] flex flex-col gap-0.5 ${
            doubtfulCount > 0 ? 'clay-feedback-doubt' : 'clay-inset'
          }`}
        >
          <span className="text-[11px] font-medium opacity-80">Ragu-ragu</span>
          <span className="text-sm font-bold">{doubtfulCount}</span>
        </div>
        <div className="clay-inset px-2 py-2 flex flex-col gap-0.5">
          <span className="text-[11px] font-medium text-[#7B84A6]">Kosong</span>
          <span className="text-sm font-bold text-[#1D2042]">{emptyCount}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] text-[#7B84A6]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#5D6BFF]" />
          Aktif
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EEF1FF] border-2 border-[#5D6BFF]" />
          Dijawab
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FEF3C7] border border-[#D97706]" />
          Ragu-ragu
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F7F9FF] border border-[#7B84A6]/40" />
          Kosong
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2 max-h-56 overflow-y-auto p-3 -m-3">
        {questions.map((question, idx) => {
          const isActive = idx === currentIndex;
          const isDoubt = Boolean(doubtful[question.id]);
          const isDone = isAnswerComplete(question, answers[question.id] ?? null);

          const tileClass = isActive
            ? 'clay-pill-accent text-white'
            : isDoubt
              ? 'clay-feedback-doubt'
              : isDone
                ? 'clay-option-selected text-[#1D2042]'
                : 'clay-pill text-[#1D2042]';

          return (
            <button
              key={question.id}
              type="button"
              aria-current={isActive ? 'step' : undefined}
              onClick={() => {
                onSelectIndex(idx);
                onClose();
              }}
              className={`relative h-10 rounded-xl text-sm font-semibold tabular-nums ${tileClass}`}
            >
              {idx + 1}
              {isActive && isDoubt && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FBBF24] ring-1 ring-white/90"
                />
              )}
            </button>
          );
        })}
      </div>

      {onRequestAdvance && (
        <button
          type="button"
          onClick={() => {
            onClose();
            onRequestAdvance();
          }}
          className="clay-accent w-full py-3 px-4 text-sm font-semibold text-white"
        >
          {ctaLabel}
        </button>
      )}
    </BottomSheet>
  );
}

import { X } from 'lucide-react';
import type { Question, SubtestCode, UserAnswer } from '../../types/snbt';
import { isAnswerComplete } from '../../utils/quiz-evaluator';

interface QuestionNavDrawerProps {
  subtestCode: SubtestCode;
  subtestName: string;
  sectionStepLabel: string;
  questions: Question[];
  currentIndex: number;
  answers: Record<string, UserAnswer>;
  doubtful: Record<string, boolean>;
  isLastSection: boolean;
  onSelectIndex: (idx: number) => void;
  onRequestAdvance: () => void;
  onClose: () => void;
}

export function QuestionNavDrawer({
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
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Navigasi nomor soal"
      onClick={onClose}
      className="fixed inset-0 z-40 bg-[#1D2042]/40 flex items-end justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="clay-card w-full max-w-md p-5 flex flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#7B84A6] tabular-nums">
              {sectionStepLabel}
            </p>
            <h2 className="text-sm font-semibold text-[#1D2042] truncate">
              {subtestCode} · {subtestName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup navigasi soal"
            className="clay-btn w-9 h-9 rounded-xl flex items-center justify-center text-[#1D2042] shrink-0"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-[#7B84A6]">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#5D6BFF]" />
            Sedang dibuka
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#EEF1FF] border-2 border-[#5D6BFF]" />
            Terjawab
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#FEF3C7] border border-[#D97706]" />
            Ragu-ragu
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#F7F9FF] border border-[#7B84A6]/40" />
            Belum dijawab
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
                className={`h-10 rounded-xl text-sm font-semibold tabular-nums ${tileClass}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onRequestAdvance();
          }}
          className="clay-accent w-full py-3 px-4 text-sm font-semibold text-white"
        >
          {isLastSection ? 'Kumpulkan Simulasi' : 'Lanjut Subtes Berikutnya'}
        </button>
      </div>
    </div>
  );
}

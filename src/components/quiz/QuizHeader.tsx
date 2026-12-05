import { ArrowLeft, Clock, LayoutGrid } from 'lucide-react';
import type {
  Question,
  QuizSessionRecord,
  SubtestCode,
  UserAnswer,
} from '../../types/snbt';
import {
  evaluateQuestionAnswer,
  isAnswerComplete,
} from '../../utils/quiz-evaluator';
import { formatTimer } from '../../utils/session-stats';

interface QuizHeaderProps {
  mode: QuizSessionRecord['mode'];
  subtestCode: SubtestCode;
  subtestName: string;
  currentIndex: number;
  items: { question: Question }[];
  answers: Record<string, UserAnswer>;
  checked: Record<string, boolean>;
  doubtful?: Record<string, boolean>;
  sectionStepLabel?: string;
  remainingSeconds?: number;
  onSelectIndex: (idx: number) => void;
  onOpenDrawer?: () => void;
  onBack: () => void;
}

export function QuizHeader({
  mode,
  subtestCode,
  subtestName,
  currentIndex,
  items,
  answers,
  checked,
  doubtful,
  sectionStepLabel,
  remainingSeconds,
  onSelectIndex,
  onOpenDrawer,
  onBack,
}: QuizHeaderProps) {
  const isSimulation = mode === 'simulation';
  const isLowTime = isSimulation && (remainingSeconds ?? 0) < 60;

  return (
    <header className="clay-card p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={isSimulation ? 'Keluar simulasi' : 'Kembali ke Dashboard'}
            className="clay-btn w-9 h-9 rounded-xl flex items-center justify-center text-[#1D2042] shrink-0"
          >
            <ArrowLeft size={18} strokeWidth={1.75} />
          </button>
          <span className="clay-inset px-3 py-1 text-xs font-semibold text-[#5D6BFF] shrink-0">
            {subtestCode}
          </span>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold text-[#1D2042] truncate">
              {subtestName}
            </h1>
            {isSimulation && sectionStepLabel && (
              <p className="text-[11px] font-medium text-[#7B84A6] tabular-nums">
                {sectionStepLabel} · Soal {currentIndex + 1}/{items.length}
              </p>
            )}
          </div>
        </div>

        {isSimulation ? (
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`px-3 py-1.5 rounded-xl inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                isLowTime
                  ? 'clay-feedback-wrong'
                  : 'clay-inset text-[#1D2042]'
              }`}
              aria-label="Sisa waktu subtes"
            >
              <Clock size={14} strokeWidth={1.75} />
              {formatTimer(remainingSeconds ?? 0)}
            </span>
            {onOpenDrawer && (
              <button
                type="button"
                onClick={onOpenDrawer}
                aria-label="Daftar nomor soal"
                className="clay-btn w-9 h-9 rounded-xl flex items-center justify-center text-[#1D2042]"
              >
                <LayoutGrid size={16} strokeWidth={1.75} />
              </button>
            )}
          </div>
        ) : (
          <span className="text-xs font-semibold text-[#7B84A6] tabular-nums shrink-0">
            {currentIndex + 1} / {items.length}
          </span>
        )}
      </div>

      <nav
        aria-label="Navigasi nomor soal"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-4 px-3 -my-4 -mx-3"
      >
        {items.map((item, idx) => {
          const isActive = idx === currentIndex;
          const qId = item.question.id;
          let pillClass = 'clay-pill text-[#1D2042]';

          if (isActive) {
            pillClass = 'clay-pill-accent text-white';
          } else if (isSimulation) {
            if (doubtful?.[qId]) {
              pillClass = 'clay-feedback-doubt';
            } else if (isAnswerComplete(item.question, answers[qId] ?? null)) {
              pillClass = 'clay-option-selected text-[#1D2042]';
            }
          } else if (checked[qId]) {
            const isRight = evaluateQuestionAnswer(
              item.question,
              answers[qId] ?? null,
            );
            pillClass = isRight ? 'clay-feedback-correct' : 'clay-feedback-wrong';
          }

          return (
            <button
              key={qId}
              type="button"
              aria-current={isActive ? 'step' : undefined}
              onClick={() => onSelectIndex(idx)}
              className={`w-9 h-9 rounded-xl text-sm font-semibold tabular-nums shrink-0 ${pillClass}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

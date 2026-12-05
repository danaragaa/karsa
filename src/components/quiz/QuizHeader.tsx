import { ArrowLeft } from 'lucide-react';
import type { Question, SubtestCode, UserAnswer } from '../../types/snbt';
import { evaluateQuestionAnswer } from '../../utils/quiz-evaluator';

interface QuizHeaderProps {
  subtestCode: SubtestCode;
  subtestName: string;
  currentIndex: number;
  items: { question: Question }[];
  answers: Record<string, UserAnswer>;
  checked: Record<string, boolean>;
  onSelectIndex: (idx: number) => void;
  onBack: () => void;
}

export function QuizHeader({
  subtestCode,
  subtestName,
  currentIndex,
  items,
  answers,
  checked,
  onSelectIndex,
  onBack,
}: QuizHeaderProps) {
  return (
    <header className="clay-card p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke Dashboard"
            className="clay-btn w-9 h-9 rounded-xl flex items-center justify-center text-[#1D2042] shrink-0"
          >
            <ArrowLeft size={18} strokeWidth={1.75} />
          </button>
          <span className="clay-inset px-2.5 py-1 text-xs font-semibold text-[#5D6BFF] shrink-0">
            {subtestCode}
          </span>
          <h1 className="text-sm font-semibold text-[#1D2042] truncate">
            {subtestName}
          </h1>
        </div>
        <span className="text-xs font-semibold text-[#7B84A6] tabular-nums shrink-0">
          {currentIndex + 1} / {items.length}
        </span>
      </div>

      <nav
        aria-label="Navigasi nomor soal"
        className="flex items-center gap-2 overflow-x-auto py-0.5"
      >
        {items.map((item, idx) => {
          const isActive = idx === currentIndex;
          const itemChecked = Boolean(checked[item.question.id]);
          const itemCorrect =
            itemChecked &&
            evaluateQuestionAnswer(
              item.question,
              answers[item.question.id] ?? null,
            );
          const pillClass = isActive
            ? 'clay-accent text-white'
            : itemChecked
              ? itemCorrect
                ? 'clay-feedback-correct'
                : 'clay-feedback-wrong'
              : 'clay-btn text-[#1D2042]';

          return (
            <button
              key={item.question.id}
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

import { Check, X } from 'lucide-react';
import type { SingleChoiceQuestion, UserAnswer } from '../../types/snbt';
import { MathText } from '../math/MathText';

interface SingleChoiceProps {
  question: SingleChoiceQuestion;
  answer: UserAnswer | null;
  isChecked: boolean;
  onChange: (answer: UserAnswer) => void;
}

export function SingleChoice({
  question,
  answer,
  isChecked,
  onChange,
}: SingleChoiceProps) {
  const selectedKey =
    answer?.type === 'single_choice' ? answer.selectedKey : null;

  return (
    <div className="flex flex-col gap-3" role="radiogroup" aria-label="Pilihan jawaban">
      {question.options.map((opt) => {
        const isSelected = selectedKey === opt.key;
        const isCorrectOption = opt.key === question.correctKey;

        let buttonTone = 'clay-btn';
        let badgeTone = 'clay-inset text-[#1D2042]';

        if (isChecked) {
          if (isCorrectOption) {
            buttonTone = 'clay-feedback-correct';
            badgeTone = 'bg-[#16A34A] text-white';
          } else if (isSelected) {
            buttonTone = 'clay-feedback-wrong';
            badgeTone = 'bg-[#DC2626] text-white';
          } else {
            buttonTone = 'clay-btn opacity-60';
          }
        } else if (isSelected) {
          buttonTone = 'clay-btn clay-option-selected';
          badgeTone = 'bg-[#5D6BFF] text-white';
        }

        return (
          <button
            key={opt.key}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={isChecked}
            onClick={() =>
              onChange({ type: 'single_choice', selectedKey: opt.key })
            }
            className={`w-full rounded-[20px] p-3.5 flex items-start gap-3 text-left ${buttonTone}`}
          >
            <span
              className={`w-7 h-7 shrink-0 rounded-xl flex items-center justify-center text-sm font-semibold ${badgeTone}`}
            >
              {isChecked && isCorrectOption ? (
                <Check size={16} strokeWidth={2} />
              ) : isChecked && isSelected ? (
                <X size={16} strokeWidth={2} />
              ) : (
                opt.key
              )}
            </span>
            <MathText
              text={opt.text}
              inline
              className="pt-0.5 text-[15px] leading-relaxed text-[#1D2042]"
            />
          </button>
        );
      })}
    </div>
  );
}

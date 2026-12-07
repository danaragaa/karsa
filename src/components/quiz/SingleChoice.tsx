import type { KeyboardEvent } from 'react';
import { Check, Eye, EyeOff, X } from 'lucide-react';
import type { SingleChoiceQuestion, UserAnswer } from '../../types/snbt';
import type { OptionKey } from '../../utils/option-elimination';
import { MathText } from '../math/MathText';

interface SingleChoiceProps {
  question: SingleChoiceQuestion;
  answer: UserAnswer | null;
  isChecked: boolean;
  eliminatedKeys?: OptionKey[];
  onToggleEliminate?: (key: OptionKey) => void;
  onChange: (answer: UserAnswer) => void;
}

export function SingleChoice({
  question,
  answer,
  isChecked,
  eliminatedKeys = [],
  onToggleEliminate,
  onChange,
}: SingleChoiceProps) {
  const selectedKey =
    answer?.type === 'single_choice' ? answer.selectedKey : null;

  const handleSelect = (key: OptionKey) => {
    if (isChecked) return;
    onChange({ type: 'single_choice', selectedKey: key });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>, key: OptionKey) => {
    if (isChecked) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSelect(key);
    }
  };

  return (
    <div className="flex flex-col gap-3" role="radiogroup" aria-label={`Pilihan jawaban (${question.options.length} opsi)`}>
      {question.options.map((opt) => {
        const isSelected = selectedKey === opt.key;
        const isCorrectOption = opt.key === question.correctKey;
        const isEliminated = !isChecked && eliminatedKeys.includes(opt.key);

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
            buttonTone = 'clay-btn opacity-60 pointer-events-none';
          }
        } else if (isSelected) {
          buttonTone = 'clay-btn clay-option-selected';
          badgeTone = 'bg-[#5D6BFF] text-white';
        } else if (isEliminated) {
          buttonTone = 'clay-btn opacity-50';
        }

        return (
          <div
            key={opt.key}
            role="radio"
            tabIndex={isChecked ? -1 : 0}
            aria-checked={isSelected}
            aria-disabled={isChecked}
            onClick={() => handleSelect(opt.key)}
            onKeyDown={(e) => handleKeyDown(e, opt.key)}
            className={`w-full rounded-[20px] p-3.5 flex items-start gap-3 text-left ${
              isChecked ? 'cursor-default' : 'cursor-pointer'
            } ${buttonTone}`}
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

            <div className="min-w-0 flex-1 pt-0.5">
              <MathText
                text={opt.text}
                inline
                className={`text-[15px] leading-relaxed text-[#1D2042] ${
                  isEliminated ? 'line-through' : ''
                }`}
              />
            </div>

            {!isChecked && onToggleEliminate && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleEliminate(opt.key);
                }}
                aria-label={
                  isEliminated
                    ? `Batalkan coretan opsi ${opt.key}`
                    : `Coret opsi ${opt.key}`
                }
                aria-pressed={isEliminated}
                className={`min-h-11 min-w-11 -mr-1.5 -my-1.5 rounded-full flex items-center justify-center shrink-0 transition-opacity ${
                  isEliminated
                    ? 'clay-inset text-[#5D6BFF] opacity-100'
                    : 'text-[#7B84A6]/80 active:text-[#1D2042]'
                }`}
              >
                {isEliminated ? (
                  <Eye size={14} strokeWidth={2} />
                ) : (
                  <EyeOff size={14} strokeWidth={1.75} />
                )}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

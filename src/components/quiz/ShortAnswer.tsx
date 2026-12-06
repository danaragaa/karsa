import type { ShortAnswerQuestion, UserAnswer } from '../../types/snbt';
import { evaluateQuestionAnswer } from '../../utils/quiz-evaluator';

interface ShortAnswerProps {
  question: ShortAnswerQuestion;
  answer: UserAnswer | null;
  isChecked: boolean;
  onChange: (answer: UserAnswer) => void;
}

export function ShortAnswer({
  question,
  answer,
  isChecked,
  onChange,
}: ShortAnswerProps) {
  const value = answer?.type === 'short_answer' ? answer.value : '';
  const isCorrect = isChecked && evaluateQuestionAnswer(question, answer);

  const inputTone = isChecked
    ? isCorrect
      ? 'clay-feedback-correct rounded-[18px]'
      : 'clay-feedback-wrong rounded-[18px]'
    : 'clay-inset';

  return (
    <div className="flex flex-col gap-2.5">
      <label
        htmlFor={`short-${question.id}`}
        className="text-xs font-semibold text-[#7B84A6]"
      >
        Jawaban Anda
      </label>
      <input
        id={`short-${question.id}`}
        type="text"
        inputMode="text"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        autoComplete="off"
        disabled={isChecked}
        value={value}
        placeholder={
          isChecked && value.trim() === ''
            ? 'Tidak dijawab'
            : (question.placeholder ?? 'Ketik jawaban singkat')
        }
        onFocus={(e) => {
          const el = e.currentTarget;
          window.setTimeout(
            () => el.scrollIntoView({ block: 'center', behavior: 'smooth' }),
            150,
          );
        }}
        onChange={(e) =>
          onChange({ type: 'short_answer', value: e.target.value })
        }
        className={`w-full px-4 py-3.5 text-[16px] font-medium text-[#1D2042] placeholder:text-[#7B84A6] focus:outline-2 focus:outline-[#5D6BFF] tabular-nums ${inputTone}`}
      />
      {isChecked && (
        <p className="text-sm font-medium text-[#1D2042] tabular-nums">
          Kunci jawaban:{' '}
          <span className="font-semibold text-[#16A34A]">
            {question.acceptedAnswers.join(' / ')}
          </span>
        </p>
      )}
    </div>
  );
}

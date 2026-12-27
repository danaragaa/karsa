import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Pencil, XCircle } from 'lucide-react';
import type { Passage, Question, UserAnswer } from '../../types/snbt';
import {
  AI_SCRATCHPAD_WARNING_TEXT,
  detectAiScratchpadWarning,
} from '../../utils/explanation-warning';
import {
  clearEliminatedOption,
  toggleEliminatedOption,
  type EliminatedOptionsMap,
  type OptionKey,
} from '../../utils/option-elimination';
import { isAnswerComplete } from '../../utils/quiz-evaluator';
import { MathText } from '../math/MathText';
import { ComplexTable } from './ComplexTable';
import { PassageViewer } from './PassageViewer';
import { ReexplainBox } from './ReexplainBox';
import { ShortAnswer } from './ShortAnswer';
import { SingleChoice } from './SingleChoice';

interface QuestionViewProps {
  question: Question;
  passage: Passage | null;
  answer: UserAnswer | null;
  isChecked: boolean;
  isCorrect: boolean;
  timeSpentSeconds: number;
  defaultPassageExpanded?: boolean;
  interactive?: boolean;
  eliminatedOptions?: EliminatedOptionsMap;
  onEliminatedOptionsChange?: (options: EliminatedOptionsMap) => void;
  onAnswerChange?: (answer: UserAnswer | null) => void;
  onEditQuestion?: () => void;
}

const NOOP = () => {};

export function QuestionView({
  question,
  passage,
  answer,
  isChecked,
  isCorrect,
  timeSpentSeconds,
  defaultPassageExpanded = true,
  interactive = false,
  eliminatedOptions = {},
  onEliminatedOptionsChange = NOOP,
  onAnswerChange = NOOP,
  onEditQuestion,
}: QuestionViewProps) {
  const [isPassagePinned, setIsPassagePinned] = useState(false);

  const statusLabel = isCorrect
    ? 'Jawaban benar'
    : isAnswerComplete(question, answer)
      ? 'Jawaban belum tepat'
      : 'Tidak dijawab';

  const handleSingleChoiceChange = (nextAnswer: UserAnswer) => {
    if (nextAnswer.type === 'single_choice') {
      onEliminatedOptionsChange(
        clearEliminatedOption(eliminatedOptions, question.id, nextAnswer.selectedKey),
      );
    }
    onAnswerChange(nextAnswer);
  };

  const handleToggleEliminate = (key: OptionKey) => {
    const { nextMap, isNowEliminated } = toggleEliminatedOption(
      eliminatedOptions,
      question.id,
      key,
    );
    onEliminatedOptionsChange(nextMap);
    if (
      isNowEliminated &&
      answer?.type === 'single_choice' &&
      answer.selectedKey === key
    ) {
      onAnswerChange(null);
    }
  };

  return (
    <>
      {passage && (
        <PassageViewer
          key={passage.id}
          passage={passage}
          defaultExpanded={isPassagePinned ? true : defaultPassageExpanded}
          isPinned={interactive ? isPassagePinned : false}
          onTogglePin={
            interactive ? () => setIsPassagePinned((prev) => !prev) : undefined
          }
        />
      )}

      <section className="reading-surface allow-select p-4" aria-label="Pertanyaan">
        {question.topic && (
          <p className="mb-2 text-xs font-medium text-[#7B84A6]">
            {question.topic}
          </p>
        )}
        {question.imageUrl && (
          <img
            src={question.imageUrl}
            alt="Ilustrasi soal"
            className="mb-3 max-w-full h-auto rounded-xl"
          />
        )}
        <MathText text={question.prompt} className="text-[#1D2042]" />
      </section>

      <section aria-label="Area jawaban">
        {question.type === 'single_choice' && (
          <SingleChoice
            question={question}
            answer={answer}
            isChecked={isChecked}
            eliminatedKeys={eliminatedOptions[question.id]}
            onToggleEliminate={interactive ? handleToggleEliminate : undefined}
            onChange={handleSingleChoiceChange}
          />
        )}
        {question.type === 'complex_table' && (
          <ComplexTable
            question={question}
            answer={answer}
            isChecked={isChecked}
            onChange={onAnswerChange}
          />
        )}
        {question.type === 'short_answer' && (
          <ShortAnswer
            question={question}
            answer={answer}
            isChecked={isChecked}
            onChange={onAnswerChange}
          />
        )}
      </section>

      {isChecked && (
        <section
          className="flex flex-col gap-3"
          aria-label="Hasil dan pembahasan"
        >
          <div
            className={`rounded-2xl px-4 py-3 flex items-center justify-between gap-2 ${
              isCorrect ? 'clay-feedback-correct' : 'clay-feedback-wrong'
            }`}
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold">
              {isCorrect ? (
                <CheckCircle2 size={18} strokeWidth={1.75} />
              ) : (
                <XCircle size={18} strokeWidth={1.75} />
              )}
              {statusLabel}
            </span>
            <span className="text-xs font-medium tabular-nums">
              {timeSpentSeconds} dtk
            </span>
          </div>

          <div className="reading-surface allow-select p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#1D2042]">Pembahasan</h2>
              {!interactive && onEditQuestion && (
                <button
                  type="button"
                  onClick={onEditQuestion}
                  className="clay-btn min-h-11 px-3 rounded-xl text-xs font-bold text-(--accent-primary) inline-flex items-center gap-1.5 shrink-0"
                >
                  <Pencil size={13} strokeWidth={2.2} />
                  <span>Edit</span>
                </button>
              )}
            </div>
            {detectAiScratchpadWarning(question.explanation) && (
              <div className="rounded-2xl border border-(--fb-doubt-border) bg-(--fb-doubt-bg) text-(--fb-doubt-text) px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium leading-relaxed inline-flex items-start gap-2 min-w-0 flex-1 wrap-break-word">
                  <AlertTriangle size={14} strokeWidth={2.2} className="shrink-0 mt-0.5" />
                  <span>{AI_SCRATCHPAD_WARNING_TEXT}</span>
                </p>
                {onEditQuestion && (
                  <button
                    type="button"
                    onClick={onEditQuestion}
                    className="clay-btn min-h-11 px-3 rounded-xl text-xs font-bold text-(--text-primary) shrink-0"
                  >
                    Edit Soal
                  </button>
                )}
              </div>
            )}
            <MathText text={question.explanation} spaced className="text-[#1D2042]" />
          </div>

          <ReexplainBox
            key={question.id}
            question={question}
            passage={passage}
            userAnswer={answer}
          />
        </section>
      )}
    </>
  );
}

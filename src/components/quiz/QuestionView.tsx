import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { Passage, Question, UserAnswer } from '../../types/snbt';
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

          <div className="reading-surface allow-select p-4">
            <h2 className="mb-3 text-sm font-semibold text-[#1D2042]">
              Pembahasan
            </h2>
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

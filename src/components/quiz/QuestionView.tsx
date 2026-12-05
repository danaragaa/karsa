import { CheckCircle2, XCircle } from 'lucide-react';
import type { Passage, Question, UserAnswer } from '../../types/snbt';
import { MathText } from '../math/MathText';
import { ComplexTable } from './ComplexTable';
import { PassageViewer } from './PassageViewer';
import { ShortAnswer } from './ShortAnswer';
import { SingleChoice } from './SingleChoice';

interface QuestionViewProps {
  question: Question;
  passage: Passage | null;
  answer: UserAnswer | null;
  isChecked: boolean;
  isCorrect: boolean;
  timeSpentSeconds: number;
  onAnswerChange: (answer: UserAnswer) => void;
}

export function QuestionView({
  question,
  passage,
  answer,
  isChecked,
  isCorrect,
  timeSpentSeconds,
  onAnswerChange,
}: QuestionViewProps) {
  return (
    <>
      {passage && <PassageViewer key={passage.id} passage={passage} />}

      <section className="reading-surface p-4" aria-label="Pertanyaan">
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
            onChange={onAnswerChange}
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
              {isCorrect ? 'Jawaban benar' : 'Jawaban belum tepat'}
            </span>
            <span className="text-xs font-medium tabular-nums">
              {timeSpentSeconds} dtk
            </span>
          </div>

          <div className="reading-surface p-4">
            <h2 className="mb-2 text-sm font-semibold text-[#1D2042]">
              Pembahasan
            </h2>
            <MathText text={question.explanation} className="text-[#1D2042]" />
          </div>
        </section>
      )}
    </>
  );
}

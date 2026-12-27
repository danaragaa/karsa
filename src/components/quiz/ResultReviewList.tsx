import type { ErrorBankItem, MistakeReason, Passage, Question, QuestionAttemptRecord, QuizSessionRecord } from '../../types/snbt';
import { ResultErrorFeedback } from '../error-bank/ResultErrorFeedback';
import { QuestionView } from './QuestionView';

export type ResultReviewFilter = 'all' | 'wrong';

interface ResultReviewListProps {
  session: QuizSessionRecord;
  filter: ResultReviewFilter;
  wrongCount: number;
  hasPackages: boolean;
  reviewItems: { attempt: QuestionAttemptRecord; number: number }[];
  questionEntryMap: Map<string, { packageId: string; question: Question; passage: Passage | null }>;
  errorBankMap: Record<string, ErrorBankItem>;
  onFilterChange: (filter: ResultReviewFilter) => void;
  onReasonChange: (questionId: string, reason: MistakeReason | undefined) => void;
  onEditQuestion?: (entry: { packageId: string; question: Question; passage: Passage | null }) => void;
}

export function ResultReviewList({
  session,
  filter,
  wrongCount,
  hasPackages,
  reviewItems,
  questionEntryMap,
  errorBankMap,
  onFilterChange,
  onReasonChange,
  onEditQuestion,
}: ResultReviewListProps) {
  return (
    <section className="flex flex-col gap-3" aria-label="Review soal">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onFilterChange('all')}
          className={`min-h-11 py-2 px-4 rounded-2xl text-xs font-semibold tabular-nums ${
            filter === 'all' ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
          }`}
        >
          Semua ({session.attempts.length})
        </button>
        <button
          type="button"
          onClick={() => onFilterChange('wrong')}
          className={`min-h-11 py-2 px-4 rounded-2xl text-xs font-semibold tabular-nums ${
            filter === 'wrong' ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
          }`}
        >
          Salah ({wrongCount})
        </button>
      </div>

      {!hasPackages ? (
        <div className="clay-card p-4 text-center">
          <p className="text-sm text-[#7B84A6]">
            Paket soal asli sudah tidak tersedia untuk menampilkan pembahasan
          </p>
        </div>
      ) : reviewItems.length === 0 ? (
        <div className="clay-card p-4 text-center">
          <p className="text-sm font-medium text-[#16A34A]">
            Semua soal dijawab benar
          </p>
        </div>
      ) : (
        reviewItems.map(({ attempt, number }) => {
          const entry = questionEntryMap.get(attempt.questionId);
          if (!entry) return null;
          const { question, passage } = entry;

          return (
            <article key={attempt.questionId} className="flex flex-col gap-3 pt-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#7B84A6] tabular-nums">
                <span>Soal #{number} · {attempt.subtest}</span>
                <span>{attempt.timeSpentSeconds} dtk</span>
              </div>
              <QuestionView
                question={question}
                passage={passage}
                answer={attempt.answer}
                isChecked={true}
                isCorrect={attempt.isCorrect}
                timeSpentSeconds={attempt.timeSpentSeconds}
                defaultPassageExpanded={false}
                onEditQuestion={onEditQuestion ? () => onEditQuestion(entry) : undefined}
              />
              {errorBankMap[attempt.questionId] && (
                <ResultErrorFeedback
                  mode={session.mode}
                  isCorrect={attempt.isCorrect}
                  wasAnswered={attempt.answer !== null}
                  item={errorBankMap[attempt.questionId]}
                  onReasonChange={(reason) => onReasonChange(attempt.questionId, reason)}
                />
              )}
            </article>
          );
        })
      )}
    </section>
  );
}

import type {
  ErrorBankItem,
  QuestionAttemptRecord,
  QuizSessionRecord,
} from '../types/snbt';

export const SLOW_THRESHOLD_SECONDS = 120;

export function computeNextErrorBankItem(
  existing: ErrorBankItem | undefined,
  params: {
    attempt: QuestionAttemptRecord;
    packageId: string;
    mode: QuizSessionRecord['mode'];
    nowIso: string;
  },
): ErrorBankItem | null {
  const { attempt, packageId, mode, nowIso } = params;

  // In practice & error_bank, skip unanswered attempts so unfinished drills are not penalized.
  if ((mode === 'practice' || mode === 'error_bank') && attempt.answer === null) {
    return null;
  }

  const resolvedPackageId = existing?.packageId ?? packageId;

  if (mode === 'error_bank') {
    if (attempt.isCorrect) {
      const consecutiveCorrect = (existing?.consecutiveCorrect ?? 0) + 1;
      return {
        questionId: attempt.questionId,
        packageId: resolvedPackageId,
        subtest: attempt.subtest,
        wrongCount: existing?.wrongCount ?? 1,
        consecutiveCorrect,
        lastWrongAt: existing?.lastWrongAt ?? nowIso,
        mastered: consecutiveCorrect >= 2,
      };
    }

    return {
      questionId: attempt.questionId,
      packageId: resolvedPackageId,
      subtest: attempt.subtest,
      wrongCount: (existing?.wrongCount ?? 0) + 1,
      consecutiveCorrect: 0,
      lastWrongAt: nowIso,
      mastered: false,
    };
  }

  const shouldFlag =
    !attempt.isCorrect || attempt.timeSpentSeconds > SLOW_THRESHOLD_SECONDS;
  if (!shouldFlag) return null;

  return {
    questionId: attempt.questionId,
    packageId: resolvedPackageId,
    subtest: attempt.subtest,
    wrongCount: (existing?.wrongCount ?? 0) + 1,
    consecutiveCorrect: 0,
    lastWrongAt: nowIso,
    mastered: false,
  };
}

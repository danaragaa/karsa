import type {
  ErrorBankItem,
  QuestionAttemptRecord,
  QuizSessionRecord,
} from '../types/snbt';
import { computeNextSrsAfterDrill } from './srs-scheduler.ts';

export const SLOW_THRESHOLD_SECONDS = 120;

export function computeNextErrorBankItem(
  existing: ErrorBankItem | undefined,
  params: {
    attempt: QuestionAttemptRecord;
    packageId: string;
    mode: QuizSessionRecord['mode'];
    nowIso: string;
    nowMs?: number;
  },
): ErrorBankItem | null {
  const { attempt, packageId, mode, nowIso, nowMs } = params;

  // In practice & error_bank, skip unanswered attempts so unfinished drills are not penalized.
  if ((mode === 'practice' || mode === 'error_bank') && attempt.answer === null) {
    return null;
  }

  const parsedNow = nowMs ?? Date.parse(nowIso);
  const resolvedNow = Number.isFinite(parsedNow) ? parsedNow : Date.now();
  const resolvedPackageId = existing?.packageId ?? packageId;

  if (mode === 'error_bank') {
    const seed: ErrorBankItem = existing ?? {
      questionId: attempt.questionId,
      packageId: resolvedPackageId,
      subtest: attempt.subtest,
      wrongCount: 1,
      consecutiveCorrect: 0,
      lastWrongAt: nowIso,
      mastered: false,
      srsStage: 0,
      nextReviewAt: resolvedNow,
      lapses: 0,
    };
    return computeNextSrsAfterDrill(
      { ...seed, packageId: resolvedPackageId, subtest: attempt.subtest },
      attempt.isCorrect,
      resolvedNow,
    );
  }

  const shouldFlag =
    !attempt.isCorrect || attempt.timeSpentSeconds > SLOW_THRESHOLD_SECONDS;
  if (!shouldFlag) return null;

  return {
    ...(existing?.mistakeReason ? { mistakeReason: existing.mistakeReason } : {}),
    questionId: attempt.questionId,
    packageId: resolvedPackageId,
    subtest: attempt.subtest,
    wrongCount: (existing?.wrongCount ?? 0) + 1,
    consecutiveCorrect: 0,
    lastWrongAt: nowIso,
    mastered: false,
    srsStage: 0,
    nextReviewAt: resolvedNow,
    lastReviewedAt: existing?.lastReviewedAt,
    lapses: existing?.lapses ?? 0,
  };
}

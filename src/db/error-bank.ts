import type {
  ErrorBankItem,
  MistakeReason,
  QuestionAttemptRecord,
  QuizSessionRecord,
} from '../types/snbt';
import { computeNextErrorBankItem } from '../utils/error-bank-rules';
import { markErrorsChangedInMeta, markSessionChangedInMeta } from '../utils/cloud-sync-meta';
import { scheduleCloudPush } from '../utils/cloud-sync-trigger';
import { db } from './database';

export { computeNextErrorBankItem };

export async function syncErrorBankFromAttempts(
  packageId: string,
  attempts: QuestionAttemptRecord[],
  mode: QuizSessionRecord['mode'],
  questionPackageMap?: Record<string, string>,
): Promise<void> {
  const nowIso = new Date().toISOString();
  const changedIds: string[] = [];

  await db.transaction('rw', db.errorBank, async () => {
    for (const attempt of attempts) {
      const existing = await db.errorBank.get(attempt.questionId);
      const next = computeNextErrorBankItem(existing, {
        attempt,
        packageId: questionPackageMap?.[attempt.questionId] ?? packageId,
        mode,
        nowIso,
      });
      if (next) {
        await db.errorBank.put(next);
        changedIds.push(attempt.questionId);
      }
    }
  });

  if (changedIds.length > 0) {
    markErrorsChangedInMeta(changedIds);
    scheduleCloudPush();
  }
}

export async function saveSessionAndSyncErrorBank(
  record: QuizSessionRecord,
  questionPackageMap?: Record<string, string>,
): Promise<number> {
  const nowIso = record.completedAt || new Date().toISOString();
  const changedErrorIds: string[] = [];

  const savedSessionId = await db.transaction('rw', db.sessions, db.errorBank, async () => {
    const sessionId = await db.sessions.add(record);
    for (const attempt of record.attempts) {
      const existing = await db.errorBank.get(attempt.questionId);
      const next = computeNextErrorBankItem(existing, {
        attempt,
        packageId: questionPackageMap?.[attempt.questionId] ?? record.packageId,
        mode: record.mode,
        nowIso,
      });
      if (next) {
        await db.errorBank.put(next);
        changedErrorIds.push(attempt.questionId);
      }
    }
    return Number(sessionId);
  });

  markSessionChangedInMeta(record);
  if (changedErrorIds.length > 0) {
    markErrorsChangedInMeta(changedErrorIds);
  }
  scheduleCloudPush();
  return savedSessionId;
}

export async function updateErrorBankReason(
  questionId: string,
  reason: MistakeReason | undefined,
): Promise<ErrorBankItem | null> {
  const updated = await db.transaction('rw', db.errorBank, async () => {
    const existing = await db.errorBank.get(questionId);
    if (!existing) return null;
    const next: ErrorBankItem = { ...existing };
    if (reason) {
      next.mistakeReason = reason;
    } else {
      delete next.mistakeReason;
    }
    await db.errorBank.put(next);
    return next;
  });
  if (updated) {
    markErrorsChangedInMeta([questionId]);
    scheduleCloudPush();
  }
  return updated;
}

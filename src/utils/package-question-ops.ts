import { db, upsertPackageSafely } from '../db/database';
import type { Passage, Question, QuestionPackage } from '../types/snbt';
import { markErrorsDeletedInMeta } from './cloud-sync-meta.ts';
import { scheduleCloudPush } from './cloud-sync-trigger.ts';
import {
  applyQuestionUpdateToPackage,
  countQuestionsInPackage,
  removeQuestionFromPackage,
} from './package-question-pure.ts';
import { normalizePackageSubtests } from './subtest-code.ts';

export { applyQuestionUpdateToPackage, countQuestionsInPackage, removeQuestionFromPackage };

export async function updateQuestionInPackage(
  packageId: string,
  updatedQuestion: Question,
  updatedPassage?: Passage | null,
): Promise<{ ok: true; updatedPkg: QuestionPackage } | { ok: false; error: string }> {
  const rawPkg = await db.packages.get(packageId);
  if (!rawPkg) {
    return { ok: false, error: 'Paket asal soal tidak ditemukan.' };
  }
  const normalized = normalizePackageSubtests(rawPkg);
  const exists = normalized.subtests.some((s) =>
    s.questions.some((q) => q.id === updatedQuestion.id),
  );
  if (!exists) {
    return { ok: false, error: 'Soal tidak ditemukan di dalam paket.' };
  }
  const updatedPkg = applyQuestionUpdateToPackage(normalized, updatedQuestion, updatedPassage);
  await upsertPackageSafely(updatedPkg);
  scheduleCloudPush();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('karsa:data-restored'));
  }
  return { ok: true, updatedPkg };
}

export async function deleteQuestionFromPackage(
  packageId: string,
  questionId: string,
): Promise<{ ok: true; updatedPkg: QuestionPackage } | { ok: false; error: string }> {
  const rawPkg = await db.packages.get(packageId);
  if (!rawPkg) {
    return { ok: false, error: 'Paket asal soal tidak ditemukan.' };
  }
  const normalized = normalizePackageSubtests(rawPkg);
  const result = removeQuestionFromPackage(normalized, questionId);
  if (!result.ok) return result;

  const existingErr = await db.errorBank.get(questionId);
  if (existingErr) {
    await db.errorBank.delete(questionId);
    markErrorsDeletedInMeta([questionId]);
  }
  await upsertPackageSafely(result.updatedPkg);
  scheduleCloudPush();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('karsa:data-restored'));
  }
  return { ok: true, updatedPkg: result.updatedPkg };
}

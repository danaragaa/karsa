import type { Passage, Question, QuestionPackage } from '../types/snbt';

export function countQuestionsInPackage(pkg: QuestionPackage): number {
  return pkg.subtests.reduce((sum, section) => sum + section.questions.length, 0);
}

export function applyQuestionUpdateToPackage(
  pkg: QuestionPackage,
  updatedQuestion: Question,
  updatedPassage?: Passage | null,
): QuestionPackage {
  const nextSubtests = pkg.subtests.map((section) => ({
    ...section,
    questions: section.questions.map((q) => (q.id === updatedQuestion.id ? updatedQuestion : q)),
  }));
  const nextPassages =
    updatedPassage && pkg.passages.some((p) => p.id === updatedPassage.id)
      ? pkg.passages.map((p) => (p.id === updatedPassage.id ? updatedPassage : p))
      : pkg.passages;
  return {
    ...pkg,
    passages: nextPassages,
    subtests: nextSubtests,
  };
}

export function removeQuestionFromPackage(
  pkg: QuestionPackage,
  questionId: string,
): { ok: true; updatedPkg: QuestionPackage; remainingCount: number } | { ok: false; error: string } {
  const total = countQuestionsInPackage(pkg);
  const exists = pkg.subtests.some((s) => s.questions.some((q) => q.id === questionId));
  if (!exists) {
    return { ok: false, error: 'Soal tidak ditemukan di dalam paket.' };
  }
  if (total <= 1) {
    return {
      ok: false,
      error: 'Tidak dapat menghapus soal terakhir agar paket tidak menjadi kosong (0 soal).',
    };
  }
  const nextSubtests = pkg.subtests
    .map((section) => ({
      ...section,
      questions: section.questions.filter((q) => q.id !== questionId),
    }))
    .filter((section) => section.questions.length > 0);
  return {
    ok: true,
    updatedPkg: { ...pkg, subtests: nextSubtests },
    remainingCount: total - 1,
  };
}

import type { ErrorBankItem, Passage, Question, QuestionPackage } from '../types/snbt';
import { getNormalizedSrsState, isItemDue, sortErrorBankForDrill } from './srs-scheduler';

export interface ResolvedErrorEntry {
  item: ErrorBankItem;
  question: Question;
  passage: Passage | null;
}

export function buildQuestionEntryMap(packages: QuestionPackage[]) {
  const map = new Map<string, { question: Question; passage: Passage | null }>();
  packages.forEach((pkg) => {
    const pMap = new Map(pkg.passages.map((p) => [p.id, p]));
    pkg.subtests.forEach((section) =>
      section.questions.forEach((q) =>
        map.set(q.id, {
          question: q,
          passage: q.passageId ? (pMap.get(q.passageId) ?? null) : null,
        }),
      ),
    );
  });
  return map;
}

export function buildErrorBuckets(
  errorItems: ErrorBankItem[],
  questionEntryMap: Map<string, { question: Question; passage: Passage | null }>,
  referenceNow: number,
) {
  const resolved: ResolvedErrorEntry[] = [];
  for (const item of errorItems) {
    const found = questionEntryMap.get(item.questionId);
    if (found) resolved.push({ item, question: found.question, passage: found.passage });
  }
  const orderByDrill = (list: ResolvedErrorEntry[]) => {
    const rank = new Map(
      sortErrorBankForDrill(list.map((e) => e.item), referenceNow).map((it, idx) => [
        it.questionId,
        idx,
      ]),
    );
    return [...list].sort(
      (a, b) => (rank.get(a.item.questionId) ?? 0) - (rank.get(b.item.questionId) ?? 0),
    );
  };
  return {
    due: orderByDrill(resolved.filter((e) => isItemDue(e.item, referenceNow))),
    scheduled: orderByDrill(
      resolved.filter(
        (e) => !getNormalizedSrsState(e.item, referenceNow).mastered && !isItemDue(e.item, referenceNow),
      ),
    ),
    mastered: resolved
      .filter((e) => getNormalizedSrsState(e.item, referenceNow).mastered)
      .sort((a, b) => (b.item.lastReviewedAt ?? 0) - (a.item.lastReviewedAt ?? 0)),
  };
}

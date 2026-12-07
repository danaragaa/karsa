import type { ErrorBankItem } from '../types/snbt';

export const SRS_INTERVAL_DAYS = [0, 1, 3, 7, 14] as const;
export const MAX_SRS_STAGE = 5;
export const DAY_MS = 86_400_000;

export interface NormalizedSrsState {
  srsStage: number;
  mastered: boolean;
  nextReviewAt: number;
  lapses: number;
}

export function startOfLocalDayMs(epochMs: number): number {
  const d = new Date(epochMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function addLocalCalendarDaysMs(nowMs: number, days: number): number {
  const d = new Date(nowMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime();
}

export function getNormalizedSrsState(
  item: ErrorBankItem,
  now = Date.now(),
): NormalizedSrsState {
  const lapses =
    typeof item.lapses === 'number' && Number.isFinite(item.lapses) && item.lapses > 0
      ? Math.trunc(item.lapses)
      : 0;
  const hasStage = typeof item.srsStage === 'number' && Number.isFinite(item.srsStage);

  if (item.mastered || (hasStage && item.srsStage! >= MAX_SRS_STAGE)) {
    return {
      srsStage: MAX_SRS_STAGE,
      mastered: true,
      nextReviewAt:
        typeof item.nextReviewAt === 'number' && Number.isFinite(item.nextReviewAt)
          ? item.nextReviewAt
          : now,
      lapses,
    };
  }

  const srsStage = hasStage ? Math.max(0, Math.min(MAX_SRS_STAGE - 1, Math.trunc(item.srsStage!))) : 0;
  const nextReviewAt =
    typeof item.nextReviewAt === 'number' && Number.isFinite(item.nextReviewAt)
      ? item.nextReviewAt
      : 0;

  return { srsStage, mastered: false, nextReviewAt, lapses };
}

export function isItemDue(item: ErrorBankItem, now = Date.now()): boolean {
  const state = getNormalizedSrsState(item, now);
  return !state.mastered && now >= state.nextReviewAt;
}

export function countDueErrors(items: readonly ErrorBankItem[], now = Date.now()): number {
  let count = 0;
  for (const item of items) {
    if (isItemDue(item, now)) count += 1;
  }
  return count;
}

export function isLeechItem(item: ErrorBankItem): boolean {
  return (item.lapses ?? 0) >= 3 || item.wrongCount >= 4;
}

export function computeNextSrsAfterDrill(
  item: ErrorBankItem,
  isCorrect: boolean,
  now = Date.now(),
): ErrorBankItem {
  const state = getNormalizedSrsState(item, now);

  if (isCorrect) {
    const nextStage = Math.min(MAX_SRS_STAGE, state.srsStage + 1);
    if (nextStage >= MAX_SRS_STAGE) {
      return {
        ...item,
        consecutiveCorrect: (item.consecutiveCorrect ?? 0) + 1,
        mastered: true,
        srsStage: MAX_SRS_STAGE,
        nextReviewAt: now,
        lastReviewedAt: now,
        lapses: state.lapses,
      };
    }

    const days = SRS_INTERVAL_DAYS[nextStage] ?? 1;
    return {
      ...item,
      consecutiveCorrect: (item.consecutiveCorrect ?? 0) + 1,
      mastered: false,
      srsStage: nextStage,
      nextReviewAt: addLocalCalendarDaysMs(now, days),
      lastReviewedAt: now,
      lapses: state.lapses,
    };
  }

  return {
    ...item,
    wrongCount: (item.wrongCount ?? 0) + 1,
    consecutiveCorrect: 0,
    lastWrongAt: new Date(now).toISOString(),
    mastered: false,
    srsStage: 0,
    nextReviewAt: addLocalCalendarDaysMs(now, 1),
    lastReviewedAt: now,
    lapses: state.lapses + 1,
  };
}

export function formatNextReviewLabel(item: ErrorBankItem, now = Date.now()): string {
  const state = getNormalizedSrsState(item, now);
  if (state.mastered) return 'Sudah dikuasai!';
  if (now >= state.nextReviewAt) return 'Perlu diulang';

  const diffDays = Math.round(
    (startOfLocalDayMs(state.nextReviewAt) - startOfLocalDayMs(now)) / DAY_MS,
  );
  return diffDays <= 1 ? 'Diulang lagi besok' : `Ketemu ${diffDays} hari lagi`;
}

export function sortErrorBankForDrill(
  items: readonly ErrorBankItem[],
  now = Date.now(),
): ErrorBankItem[] {
  return [...items].sort((a, b) => {
    const aDue = isItemDue(a, now) ? 0 : 1;
    const bDue = isItemDue(b, now) ? 0 : 1;
    if (aDue !== bDue) return aDue - bDue;

    const aLeech = isLeechItem(a) ? 0 : 1;
    const bLeech = isLeechItem(b) ? 0 : 1;
    if (aLeech !== bLeech) return aLeech - bLeech;

    const aNext = getNormalizedSrsState(a, now).nextReviewAt;
    const bNext = getNormalizedSrsState(b, now).nextReviewAt;
    if (aNext !== bNext) return aNext - bNext;

    if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
    return b.lastWrongAt.localeCompare(a.lastWrongAt);
  });
}

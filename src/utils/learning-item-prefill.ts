import type { LearningItem } from '../data/learning-path-types.ts';

export function resolvePracticePrefill(
  item: Pick<LearningItem, 'displayTitle' | 'subtestCodes' | 'subSteps'>,
  highlightSubStepId?: string | null,
): { subtest: string; focus: string } {
  const activeSubStep =
    item.subSteps.find((s) => s.id === highlightSubStepId) ?? item.subSteps[0];
  return {
    subtest: activeSubStep?.subtestCodes?.[0] ?? item.subtestCodes[0] ?? 'PK',
    focus: activeSubStep?.title ?? item.displayTitle,
  };
}

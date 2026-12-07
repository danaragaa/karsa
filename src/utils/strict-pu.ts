import type { SubtestSection } from '../types/snbt';
import { resolveSectionDurationSeconds } from './quiz-timer-math.ts';

export const PU_STRICT_BLOCK_TITLES = [
  'PU · Penalaran Induktif',
  'PU · Penalaran Deduktif',
  'PU · Penalaran Kuantitatif',
] as const;

export function getSectionKey(section: Pick<SubtestSection, 'code'>, index: number): string {
  return `${section.code}-${index}`;
}

export function isPuSectionSplittable(section: SubtestSection): boolean {
  return (
    section.code === 'PU' &&
    section.questions.length >= 15 &&
    section.questions.length % 3 === 0
  );
}

export function canSplitPuStrictly(sections: SubtestSection[]): boolean {
  return sections.some(isPuSectionSplittable);
}

export function applyStrictPuSplit(
  sections: SubtestSection[],
  enabled: boolean,
): SubtestSection[] {
  if (!enabled) return sections;

  const result: SubtestSection[] = [];
  for (const section of sections) {
    if (!isPuSectionSplittable(section)) {
      result.push(section);
      continue;
    }

    const chunkSize = section.questions.length / 3;
    const totalDuration = resolveSectionDurationSeconds(section as SubtestSection & Record<string, unknown>);
    const baseDuration = Math.max(1, Math.floor(totalDuration / 3));
    const durations: [number, number, number] = [
      baseDuration,
      baseDuration,
      Math.max(1, totalDuration - baseDuration * 2),
    ];

    PU_STRICT_BLOCK_TITLES.forEach((title, blockIdx) => {
      const start = blockIdx * chunkSize;
      result.push({
        code: 'PU',
        name: title,
        durationSeconds: durations[blockIdx],
        questions: section.questions.slice(start, start + chunkSize),
      });
    });
  }

  return result;
}

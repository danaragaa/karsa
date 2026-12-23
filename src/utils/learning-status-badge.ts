import type { MasteryStatus } from './learning-path-store.ts';

export type LearningDisplayStatusKey = 'todo' | 'in_progress' | 'done' | 'learning' | 'passed';

export interface LearningDisplayStatus {
  key: LearningDisplayStatusKey;
  label: string;
  className: string;
}

/** Keeps visual pill aligned with checked sub-steps without mutating user-owned masteryMap. */
export function resolveItemDisplayStatus(
  mastery: MasteryStatus,
  checked: number,
  total: number,
): LearningDisplayStatus {
  if (mastery === 'passed') {
    return {
      key: 'passed',
      label: 'Lulus',
      className: 'bg-(--fb-correct-bg) border border-(--fb-correct-border) text-(--fb-correct-text)',
    };
  }
  if (mastery === 'learning') {
    return {
      key: 'learning',
      label: 'Belajar',
      className: 'bg-(--fb-doubt-bg) border border-(--fb-doubt-border) text-(--fb-doubt-text)',
    };
  }
  if (total > 0 && checked >= total) {
    return {
      key: 'done',
      label: 'Selesai',
      className: 'bg-(--accent-primary)/15 border border-(--accent-primary) text-(--accent-primary)',
    };
  }
  if (checked > 0) {
    return {
      key: 'in_progress',
      label: 'Berjalan',
      className: 'bg-(--accent-primary)/10 border border-(--accent-primary)/35 text-(--accent-primary)',
    };
  }
  return {
    key: 'todo',
    label: 'Belum',
    className: 'clay-inset text-(--text-muted)',
  };
}

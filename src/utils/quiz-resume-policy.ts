export type QuizResumeDecision = 'fresh' | 'explicit_resume' | 'auto_resume';

export function resolveQuizResumeDecision(params: {
  fresh: boolean;
  resume: boolean;
  hasMatchingDraft: boolean;
}): QuizResumeDecision {
  if (params.fresh) return 'fresh';
  if (!params.hasMatchingDraft) return 'fresh';
  return params.resume ? 'explicit_resume' : 'auto_resume';
}

export function hasNonEmptyQuizDraft(draft: {
  currentIndex: number;
  sectionIndex: number;
  answeredCount: number;
  checkedIds: readonly string[];
  flaggedIds: readonly string[];
}): boolean {
  return (
    draft.currentIndex > 0 ||
    draft.sectionIndex > 0 ||
    draft.answeredCount > 0 ||
    draft.checkedIds.length > 0 ||
    draft.flaggedIds.length > 0
  );
}

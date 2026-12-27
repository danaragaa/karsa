import { useEffect, useState } from 'react';
import type { SubtestCode, UserAnswer } from '../types/snbt';
import type { EliminatedOptionsMap } from '../utils/option-elimination';
import { flaggedIdsToMap } from '../utils/question-flags';
import {
  hasNonEmptyQuizDraft,
  resolveQuizResumeDecision,
} from '../utils/quiz-resume-policy';
import { clearQuizDraft, getQuizDraft, type QuizSessionDraft } from '../utils/quiz-session-storage';
import { getSectionKey } from '../utils/strict-pu';
import {
  loadQuizBundle,
  type LoadedQuizBundle,
  type ParsedQuizParams,
} from '../utils/quiz-loader';

export interface QuizHydratedState {
  bundle: LoadedQuizBundle;
  sectionIndex: number;
  currentIndex: number;
  answers: Record<string, UserAnswer>;
  checked: Record<string, boolean>;
  doubtful: Record<string, boolean>;
  eliminatedOptions: EliminatedOptionsMap;
  isTransitioning: boolean;
  startedAt: string;
  hydrationKey: string;
  autoResumed?: boolean;
  initialTimeSpent?: Record<string, number>;
  initialSectionRemaining: {
    key: string;
    seconds: number;
    deadlineMs?: number | null;
  } | null;
}

function canResumeLocalDraft(draft: QuizSessionDraft, params: ParsedQuizParams): boolean {
  const modeMatches = !params.explicitMode || params.mode === draft.mode;
  const subtestMatches = !params.subtest || params.subtest === draft.subtestFilter;
  if (!modeMatches || !subtestMatches) return false;
  const hasProgress = params.resume || hasNonEmptyQuizDraft(draft);
  return resolveQuizResumeDecision({
    fresh: params.fresh,
    resume: params.resume,
    hasMatchingDraft: hasProgress,
  }) !== 'fresh';
}

function hydrateLocalDraft(
  loaded: LoadedQuizBundle,
  draft: QuizSessionDraft,
  autoResumed: boolean,
): QuizHydratedState | null {
  if (draft.mode !== loaded.resolvedMode || loaded.sections.length === 0) return null;
  const simulation = draft.mode === 'simulation';
  const sectionIndex = simulation
    ? Math.min(loaded.sections.length - 1, draft.sectionIndex)
    : 0;
  const section = loaded.sections[sectionIndex];
  if (!section) return null;
  const questionCount = simulation
    ? section.questions.length
    : loaded.sections.reduce((sum, item) => sum + item.questions.length, 0);
  const currentIndex = Math.min(Math.max(0, questionCount - 1), draft.currentIndex);
  const elapsedSinceSave = draft.timerPaused || draft.isTransitioning
    ? 0
    : Math.max(0, Math.floor((Date.now() - Date.parse(draft.savedAt)) / 1000));
  const remainingSeconds = Math.max(0, (draft.remainingSeconds ?? section.durationSeconds) - elapsedSinceSave);
  const paused = draft.timerPaused || draft.isTransitioning;

  return {
    bundle: loaded,
    sectionIndex,
    currentIndex,
    answers: draft.answers,
    checked: Object.fromEntries(draft.checkedIds.map((id) => [id, true])),
    doubtful: flaggedIdsToMap(draft.flaggedIds),
    eliminatedOptions: draft.eliminatedOptions,
    isTransitioning: simulation && draft.isTransitioning,
    startedAt: draft.startedAt,
    hydrationKey: `local-${draft.packageId}-${draft.savedAt}`,
    autoResumed,
    initialTimeSpent: draft.timeSpent,
    initialSectionRemaining: simulation ? {
      key: getSectionKey(section, sectionIndex),
      seconds: remainingSeconds,
      deadlineMs: paused ? null : Date.now() + remainingSeconds * 1000,
    } : null,
  };
}

export function useQuizSessionLoader(
  params: ParsedQuizParams,
  onHydrated: (state: QuizHydratedState) => void,
) {
  const {
    mode, explicitMode, source, atomic, untimed, excludeIds,
    packageId, subtest, drillScope, reason, resume, fresh, strictPu, explicitStrictPu,
  } = params;
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (fresh && packageId && !atomic) {
      clearQuizDraft(packageId, mode);
    }
    const localDraft = packageId && !fresh && !atomic ? getQuizDraft(packageId, mode) : null;
    const canResume = localDraft ? canResumeLocalDraft(localDraft, params) : false;
    const isAutoLocalResume = canResume && !resume;
    const loadParams = canResume && localDraft
      ? {
          ...params,
          mode: localDraft.mode,
          explicitMode: true,
          subtest: params.subtest ?? localDraft.subtestFilter,
          resume: true,
          strictPu: localDraft.strictPu,
          explicitStrictPu: true,
        }
      : {
          mode, explicitMode, source, atomic, untimed, excludeIds,
          packageId, subtest, drillScope, reason, resume, fresh, strictPu, explicitStrictPu,
        };
    loadQuizBundle(loadParams)
      .then((loaded) => {
        if (!active) return;
        const localHydration = canResume && localDraft && loaded.pkg.id === localDraft.packageId
          ? hydrateLocalDraft(loaded, localDraft, isAutoLocalResume)
          : null;
        if (localHydration) {
          onHydrated(localHydration);
          return;
        }
        const resumed = loaded.resumedDraft;
        if (resumed) {
          const doubtful: Record<string, boolean> = {};
          resumed.draft.flaggedIds.forEach((id) => {
            doubtful[id] = true;
          });
          onHydrated({
            bundle: loaded,
            sectionIndex: resumed.subtestIndex,
            currentIndex: resumed.questionIndex,
            answers: resumed.draft.answers,
            checked: {},
            doubtful,
            eliminatedOptions: {},
            isTransitioning: false,
            startedAt: resumed.draft.startedAt,
            hydrationKey: `resume-${resumed.draft.updatedAt}`,
            autoResumed: Boolean(loaded.autoResumed),
            initialTimeSpent: resumed.draft.questionTimeSpent,
            initialSectionRemaining: {
              key: resumed.sectionKey,
              seconds: resumed.remainingSeconds,
              deadlineMs: resumed.sectionDeadlineMs,
            },
          });
        } else {
          onHydrated({
            bundle: loaded,
            sectionIndex: 0,
            currentIndex: 0,
            answers: {},
            checked: {},
            doubtful: {},
            eliminatedOptions: {},
            isTransitioning: false,
            startedAt: new Date().toISOString(),
            hydrationKey: `fresh-${loaded.pkg.id}-${mode}-${source ?? 'pkg'}-${loaded.strictPu ? 'spu' : 'std'}`,
            initialSectionRemaining: null,
          });
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Gagal memuat database lokal');
        }
      });

    return () => {
      active = false;
    };
  }, [mode, explicitMode, source, atomic, untimed, excludeIds, packageId, subtest, params.subtest, params, drillScope, reason, resume, fresh, strictPu, explicitStrictPu, onHydrated]);

  return { loadError };
}

export type QuizModeSubtest = SubtestCode | null;

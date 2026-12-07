import { useEffect, useState } from 'react';
import type { SubtestCode, UserAnswer } from '../types/snbt';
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
  doubtful: Record<string, boolean>;
  startedAt: string;
  hydrationKey: string;
  initialTimeSpent?: Record<string, number>;
  initialSectionRemaining: {
    key: string;
    seconds: number;
    deadlineMs?: number | null;
  } | null;
}

export function useQuizSessionLoader(
  params: ParsedQuizParams,
  onHydrated: (state: QuizHydratedState) => void,
) {
  const { mode, explicitMode, source, packageId, subtest, drillScope, reason, resume, strictPu, explicitStrictPu } = params;
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadQuizBundle({ mode, explicitMode, source, packageId, subtest, drillScope, reason, resume, strictPu, explicitStrictPu })
      .then((loaded) => {
        if (!active) return;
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
            doubtful,
            startedAt: resumed.draft.startedAt,
            hydrationKey: `resume-${resumed.draft.updatedAt}`,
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
            doubtful: {},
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
  }, [mode, explicitMode, source, packageId, subtest, drillScope, reason, resume, strictPu, explicitStrictPu, onHydrated]);

  return { loadError };
}

export type QuizModeSubtest = SubtestCode | null;

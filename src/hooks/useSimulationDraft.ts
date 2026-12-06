import { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import {
  clearActiveSimulationDraft,
  saveSimulationDraft,
} from '../db/simulation-drafts';
import type { SubtestCode, UserAnswer } from '../types/snbt';
import {
  ACTIVE_SIMULATION_DRAFT_ID,
  type SimulationDraftRecord,
} from '../types/tryout';
import { isAnswerComplete } from '../utils/quiz-evaluator';
import type { LoadedQuizBundle } from '../utils/quiz-loader';
import { getSectionKey } from '../utils/strict-pu';

export function useAppBackgrounded(enabled: boolean): boolean {
  const [isBackgrounded, setIsBackgrounded] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const handleVisibility = () => {
      setIsBackgrounded(document.visibilityState === 'hidden');
    };
    const handlePageHide = () => setIsBackgrounded(true);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);

    let cancelled = false;
    let appListener: PluginListenerHandle | null = null;
    if (Capacitor.isNativePlatform()) {
      void CapacitorApp.addListener('appStateChange', ({ isActive }) => {
        setIsBackgrounded(!isActive);
      }).then((handle) => {
        if (cancelled) {
          void handle.remove();
          return;
        }
        appListener = handle;
      });
    }

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
      if (appListener) {
        void appListener.remove();
        appListener = null;
      }
    };
  }, [enabled]);

  return enabled && isBackgrounded;
}

interface UseSimulationDraftParams {
  enabled: boolean;
  isBackgrounded: boolean;
  isTransitioning?: boolean;
  bundle: LoadedQuizBundle | null;
  subtestFilter: SubtestCode | null;
  sectionIndex: number;
  currentIndex: number;
  remainingSeconds: number;
  getActiveDeadlineMs?: () => number | null;
  answers: Record<string, UserAnswer>;
  doubtful: Record<string, boolean>;
  timeSpent: Record<string, number>;
  startedAt: string;
}

export function useSimulationDraft(params: UseSimulationDraftParams) {
  const {
    enabled,
    isBackgrounded,
    bundle,
    sectionIndex,
    currentIndex,
    answers,
    doubtful,
  } = params;

  const disabledRef = useRef(false);
  const latestRef = useRef(params);

  useEffect(() => {
    latestRef.current = params;
  });

  const buildSnapshot = useCallback((freezeClock = false): SimulationDraftRecord | null => {
    const cur = latestRef.current;
    if (!cur.enabled || !cur.bundle || disabledRef.current) return null;

    const allQuestions = cur.bundle.sections.flatMap((s) => s.questions);
    const answeredCount = allQuestions.filter((q) =>
      isAnswerComplete(q, cur.answers[q.id] ?? null),
    ).length;

    const elapsedPerSubtest: Record<string, number> = {};
    cur.bundle.sections.forEach((section, idx) => {
      elapsedPerSubtest[getSectionKey(section, idx)] = section.questions.reduce(
        (sum, q) => sum + (cur.timeSpent[q.id] ?? 0),
        0,
      );
    });

    const flaggedIds = Object.entries(cur.doubtful)
      .filter(([, flagged]) => flagged)
      .map(([qId]) => qId);

    const activeSectionDuration =
      cur.bundle.sections[cur.sectionIndex]?.durationSeconds ?? cur.remainingSeconds;
    const safeRemaining =
      cur.isTransitioning || cur.remainingSeconds <= 0
        ? Math.max(1, Math.round(activeSectionDuration))
        : Math.max(1, Math.round(cur.remainingSeconds));
    const sectionDeadlineMs =
      freezeClock || cur.isTransitioning ? null : (cur.getActiveDeadlineMs?.() ?? null);

    return {
      id: ACTIVE_SIMULATION_DRAFT_ID,
      packageId: cur.bundle.pkg.id,
      packageTitle: cur.bundle.pkg.title,
      subtestFilter: cur.subtestFilter,
      strictPu: Boolean(cur.bundle.strictPu),
      subtestIndex: cur.sectionIndex,
      questionIndex: cur.currentIndex,
      remainingSeconds: safeRemaining,
      sectionDeadlineMs,
      totalSubtests: cur.bundle.sections.length,
      answeredCount,
      totalQuestions: allQuestions.length,
      answers: cur.answers,
      flaggedIds,
      elapsedPerSubtest,
      questionTimeSpent: cur.timeSpent,
      startedAt: cur.startedAt,
      updatedAt: new Date().toISOString(),
    };
  }, []);

  const flushDraftNow = useCallback(
    async (options?: { freezeClock?: boolean }): Promise<void> => {
      const snapshot = buildSnapshot(Boolean(options?.freezeClock));
      if (!snapshot) return;
      await saveSimulationDraft(snapshot);
    },
    [buildSnapshot],
  );

  const completeDraftNow = useCallback(async (): Promise<void> => {
    disabledRef.current = true;
    await clearActiveSimulationDraft();
  }, []);

  const discardDraftNow = useCallback(async (): Promise<void> => {
    disabledRef.current = true;
    await clearActiveSimulationDraft();
  }, []);

  // Save immediately when answers, flags, position, or background state change.
  useEffect(() => {
    if (!enabled || !bundle || disabledRef.current) return;
    void flushDraftNow();
  }, [enabled, bundle, isBackgrounded, sectionIndex, currentIndex, answers, doubtful, flushDraftNow]);

  // Periodic 5-second auto-save while simulation is running in foreground.
  useEffect(() => {
    if (!enabled || !bundle || isBackgrounded) return;
    const intervalId = window.setInterval(() => {
      void flushDraftNow();
    }, 5000);
    return () => window.clearInterval(intervalId);
  }, [enabled, bundle, isBackgrounded, flushDraftNow]);

  // Extra pagehide flush for abrupt WebView termination.
  useEffect(() => {
    if (!enabled) return;
    const onPageHide = () => {
      void flushDraftNow();
    };
    window.addEventListener('pagehide', onPageHide);
    return () => window.removeEventListener('pagehide', onPageHide);
  }, [enabled, flushDraftNow]);

  return { flushDraftNow, completeDraftNow, discardDraftNow };
}

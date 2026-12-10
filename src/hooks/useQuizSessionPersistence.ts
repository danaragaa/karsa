import { useCallback, useEffect, useRef } from 'react';
import type { Question, QuizSessionRecord, SubtestCode, UserAnswer } from '../types/snbt';
import type { LoadedQuizBundle } from '../utils/quiz-loader';
import { isAnswerComplete } from '../utils/quiz-evaluator';
import { saveQuizDraft, clearQuizDraft } from '../utils/quiz-session-storage';
import type { EliminatedOptionsMap } from '../utils/option-elimination';

interface PersistenceState {
  enabled: boolean;
  bundle: LoadedQuizBundle | null;
  mode: QuizSessionRecord['mode'];
  sectionIndex: number;
  currentIndex: number;
  sectionCode: SubtestCode | null;
  subtestFilter: SubtestCode | null;
  isTransitioning: boolean;
  transitionSeconds: number;
  remainingSeconds: number;
  getActiveDeadlineMs: () => number | null;
  answers: Record<string, UserAnswer>;
  checked: Record<string, boolean>;
  doubtful: Record<string, boolean>;
  eliminatedOptions: EliminatedOptionsMap;
  timeSpent: Record<string, number>;
  startedAt: string;
}

export function useQuizSessionPersistence(state: PersistenceState) {
  const latestRef = useRef(state);
  const disabledRef = useRef(false);
  useEffect(() => { latestRef.current = state; });

  const saveNow = useCallback(async (timerPaused = false) => {
    const current = latestRef.current;
    if (!current.enabled || !current.bundle || disabledRef.current) return;
    const questions: Question[] = current.bundle.sections.flatMap((section) => section.questions);
    const deadline = current.getActiveDeadlineMs();
    const remainingSeconds = current.mode === 'simulation'
      ? current.isTransitioning
        ? current.transitionSeconds
        : deadline === null
          ? current.remainingSeconds
          : Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      : null;
    const timeSpent = current.timeSpent;
    saveQuizDraft({
      packageId: current.bundle.pkg.id,
      packageTitle: current.bundle.pkg.title,
      mode: current.mode,
      currentIndex: current.currentIndex,
      sectionIndex: current.sectionIndex,
      sectionCode: current.sectionCode,
      subtestFilter: current.subtestFilter,
      strictPu: Boolean(current.bundle.strictPu),
      isTransitioning: current.isTransitioning,
      answers: current.answers,
      checkedIds: Object.keys(current.checked).filter((id) => current.checked[id]),
      flaggedIds: Object.keys(current.doubtful).filter((id) => current.doubtful[id]),
      eliminatedOptions: current.eliminatedOptions,
      remainingSeconds,
      elapsedSeconds: Object.values(timeSpent).reduce((sum, value) => sum + value, 0),
      timeSpent,
      answeredCount: questions.filter((question) =>
        isAnswerComplete(question, current.answers[question.id] ?? null),
      ).length,
      totalQuestions: questions.length,
      startedAt: current.startedAt || new Date().toISOString(),
      savedAt: new Date().toISOString(),
      timerPaused,
    });
    if (timerPaused) disabledRef.current = true;
  }, []);

  const clearNow = useCallback(() => {
    disabledRef.current = true;
    const packageId = latestRef.current.bundle?.pkg.id;
    if (packageId) clearQuizDraft(packageId, latestRef.current.mode);
  }, []);

  useEffect(() => {
    disabledRef.current = false;
  }, [state.bundle?.pkg.id]);

  useEffect(() => {
    if (!state.enabled || !state.bundle) return;
    void saveNow();
  }, [
    state.enabled, state.bundle, state.mode, state.sectionIndex, state.currentIndex,
    state.sectionCode, state.subtestFilter, state.isTransitioning, state.answers,
    state.checked, state.doubtful, state.eliminatedOptions, saveNow,
  ]);

  useEffect(() => {
    if (!state.enabled || !state.bundle) return;
    const interval = window.setInterval(() => void saveNow(), 5000);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') void saveNow();
    };
    const onPageHide = () => void saveNow();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [state.enabled, state.bundle, saveNow]);

  return { saveNow, clearNow };
}

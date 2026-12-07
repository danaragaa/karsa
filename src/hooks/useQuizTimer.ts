import { useCallback, useEffect, useRef, useState } from 'react';
import {
  accumulateQuestionSlice,
  createSimulationClockState,
  syncSimulationClock,
  type ActiveQuestionSlice,
  type InitialSectionRemaining,
} from '../utils/quiz-timer-math';

interface UseQuizTimerParams {
  activeQuestionId: string | null;
  isQuestionPaused: boolean;
  isSimulation: boolean;
  isPaused?: boolean;
  sectionKey: string;
  sectionDurationSeconds: number;
  hydrationKey?: string;
  initialTimeSpent?: Record<string, number>;
  initialSectionRemaining?: InitialSectionRemaining | null;
  onSectionExpire: () => void;
}

export function useQuizTimer({
  activeQuestionId,
  isQuestionPaused,
  isSimulation,
  isPaused = false,
  sectionKey,
  sectionDurationSeconds,
  hydrationKey = '',
  initialTimeSpent,
  initialSectionRemaining = null,
  onSectionExpire,
}: UseQuizTimerParams) {
  const accumulatedMsRef = useRef<Record<string, number>>({});
  const seededKeyRef = useRef('');
  const activeSliceRef = useRef<ActiveQuestionSlice | null>(null);
  const clockStateRef = useRef(createSimulationClockState());
  const onExpireRef = useRef(onSectionExpire);

  const [isDocHidden, setIsDocHidden] = useState(
    () => typeof document !== 'undefined' && document.visibilityState === 'hidden',
  );
  const [timeSpent, setTimeSpent] = useState<Record<string, number>>({});
  const [countdown, setCountdown] = useState<{ key: string; seconds: number }>({
    key: '',
    seconds: sectionDurationSeconds,
  });

  useEffect(() => {
    onExpireRef.current = onSectionExpire;
  });

  useEffect(() => {
    const onVisibility = () => {
      setIsDocHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (!hydrationKey || seededKeyRef.current === hydrationKey) return;
    seededKeyRef.current = hydrationKey;
    const seeded: Record<string, number> = {};
    if (initialTimeSpent) {
      for (const [qId, sec] of Object.entries(initialTimeSpent)) {
        if (Number.isFinite(sec) && sec > 0) seeded[qId] = sec * 1000;
      }
    }
    accumulatedMsRef.current = seeded;
  }, [hydrationKey, initialTimeSpent]);

  const snapshotMsRef = useCallback((): Record<string, number> => {
    const now = Date.now();
    const { nextAccumulatedMs, snapshotSeconds } = accumulateQuestionSlice(
      accumulatedMsRef.current,
      activeSliceRef.current,
      now,
    );
    accumulatedMsRef.current = nextAccumulatedMs;
    if (activeSliceRef.current) {
      activeSliceRef.current.startedAt = now;
    }
    return snapshotSeconds;
  }, []);

  const flushQuestionTime = useCallback((): Record<string, number> => {
    const snapshot = snapshotMsRef();
    setTimeSpent(snapshot);
    return snapshot;
  }, [snapshotMsRef]);

  const effectiveQuestionPaused =
    isQuestionPaused || isPaused || (!isSimulation && isDocHidden);

  useEffect(() => {
    snapshotMsRef();
    activeSliceRef.current = null;

    if (!activeQuestionId || effectiveQuestionPaused) return;
    activeSliceRef.current = { id: activeQuestionId, startedAt: Date.now() };

    const syncStopwatch = () => {
      setTimeSpent(snapshotMsRef());
    };
    const intervalId = window.setInterval(syncStopwatch, 1000);
    window.addEventListener('focus', syncStopwatch);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncStopwatch);
      snapshotMsRef();
      activeSliceRef.current = null;
    };
  }, [activeQuestionId, effectiveQuestionPaused, snapshotMsRef]);

  useEffect(() => {
    if (!isSimulation || !sectionKey) return;
    const safeDuration =
      Number.isFinite(sectionDurationSeconds) && sectionDurationSeconds > 0
        ? Math.round(sectionDurationSeconds)
        : 60;

    const runSync = () => {
      const tick = syncSimulationClock(clockStateRef.current, {
        hydrationKey,
        sectionKey,
        durationSeconds: safeDuration,
        isPaused,
        initialRemaining: initialSectionRemaining,
        nowMs: Date.now(),
      });
      setCountdown({ key: sectionKey, seconds: tick.remainingSeconds });
      if (tick.didExpireNow) {
        onExpireRef.current();
      }
    };

    runSync();
    if (isPaused) return;

    const intervalId = window.setInterval(runSync, 250);
    const onWake = () => {
      if (document.visibilityState === 'visible') runSync();
    };
    document.addEventListener('visibilitychange', onWake);
    window.addEventListener('focus', runSync);
    window.addEventListener('pageshow', runSync);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onWake);
      window.removeEventListener('focus', runSync);
      window.removeEventListener('pageshow', runSync);
    };
  }, [
    isSimulation,
    isPaused,
    sectionKey,
    sectionDurationSeconds,
    hydrationKey,
    initialSectionRemaining,
  ]);

  const getActiveDeadlineMs = useCallback((): number | null => {
    if (!isSimulation || !sectionKey || isPaused) return null;
    const deadlineMs = clockStateRef.current.deadlines[sectionKey];
    return typeof deadlineMs === 'number' && Number.isFinite(deadlineMs)
      ? deadlineMs
      : null;
  }, [isSimulation, sectionKey, isPaused]);

  const defaultRemaining =
    initialSectionRemaining && initialSectionRemaining.key === sectionKey
      ? initialSectionRemaining.seconds
      : sectionDurationSeconds;

  const remainingSeconds =
    countdown.key === sectionKey ? countdown.seconds : defaultRemaining;

  const effectiveTimeSpent =
    Object.keys(timeSpent).length === 0 && initialTimeSpent
      ? initialTimeSpent
      : timeSpent;

  return {
    timeSpent: effectiveTimeSpent,
    remainingSeconds,
    getActiveDeadlineMs,
    flushQuestionTime,
  };
}

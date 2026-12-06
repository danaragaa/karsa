import { useCallback, useEffect, useRef, useState } from 'react';
import {
  accumulateQuestionSlice,
  computeRemainingMs,
  computeRemainingSeconds,
  resolveInitialDeadlineMs,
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
  const deadlineMapRef = useRef<Record<string, number>>({});
  const pausedRemainingMsRef = useRef<Record<string, number>>({});
  const expiredKeysRef = useRef<Set<string>>(new Set());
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
    deadlineMapRef.current = {};
    pausedRemainingMsRef.current = {};
    expiredKeysRef.current = new Set();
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
    if (!isSimulation || !sectionKey || sectionDurationSeconds <= 0) return;

    if (isPaused) {
      const existingDeadline = deadlineMapRef.current[sectionKey];
      if (existingDeadline !== undefined) {
        const leftMs = computeRemainingMs(existingDeadline, Date.now());
        pausedRemainingMsRef.current[sectionKey] = leftMs;
        delete deadlineMapRef.current[sectionKey];
        setCountdown({ key: sectionKey, seconds: Math.ceil(leftMs / 1000) });
      }
      return;
    }

    const now = Date.now();
    if (deadlineMapRef.current[sectionKey] === undefined) {
      const pausedMs = pausedRemainingMsRef.current[sectionKey];
      if (pausedMs !== undefined) {
        deadlineMapRef.current[sectionKey] = now + pausedMs;
        delete pausedRemainingMsRef.current[sectionKey];
      } else {
        deadlineMapRef.current[sectionKey] = resolveInitialDeadlineMs(
          sectionDurationSeconds,
          initialSectionRemaining,
          sectionKey,
          now,
        );
      }
    }

    const syncCountdown = () => {
      const deadlineMs = deadlineMapRef.current[sectionKey];
      if (deadlineMs === undefined) return;
      const left = computeRemainingSeconds(deadlineMs, Date.now());
      setCountdown({ key: sectionKey, seconds: left });

      if (left <= 0 && !expiredKeysRef.current.has(sectionKey)) {
        expiredKeysRef.current.add(sectionKey);
        onExpireRef.current();
      }
    };

    syncCountdown();
    const intervalId = window.setInterval(syncCountdown, 250);
    const onWake = () => {
      if (document.visibilityState === 'visible') syncCountdown();
    };
    document.addEventListener('visibilitychange', onWake);
    window.addEventListener('focus', syncCountdown);
    window.addEventListener('pageshow', syncCountdown);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onWake);
      window.removeEventListener('focus', syncCountdown);
      window.removeEventListener('pageshow', syncCountdown);
    };
  }, [
    isSimulation,
    isPaused,
    sectionKey,
    sectionDurationSeconds,
    initialSectionRemaining,
  ]);

  const getActiveDeadlineMs = useCallback((): number | null => {
    if (!isSimulation || !sectionKey || isPaused) return null;
    const deadlineMs = deadlineMapRef.current[sectionKey];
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

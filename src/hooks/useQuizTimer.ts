import { useCallback, useEffect, useRef, useState } from 'react';

interface UseQuizTimerParams {
  activeQuestionId: string | null;
  isQuestionPaused: boolean;
  isSimulation: boolean;
  isPaused?: boolean;
  sectionKey: string;
  sectionDurationSeconds: number;
  hydrationKey?: string;
  initialTimeSpent?: Record<string, number>;
  initialSectionRemaining?: { key: string; seconds: number } | null;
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
  const activeSliceRef = useRef<{ id: string; startedAt: number } | null>(null);
  const remainingMsMapRef = useRef<Record<string, number>>({});
  const onExpireRef = useRef(onSectionExpire);
  const expiredKeyRef = useRef<string | null>(null);

  const [timeSpent, setTimeSpent] = useState<Record<string, number>>({});
  const [countdown, setCountdown] = useState<{ key: string; seconds: number }>({
    key: '',
    seconds: sectionDurationSeconds,
  });

  useEffect(() => {
    onExpireRef.current = onSectionExpire;
  });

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
    remainingMsMapRef.current = {};
    expiredKeyRef.current = null;
  }, [hydrationKey, initialTimeSpent]);

  const snapshotMsRef = useCallback((): Record<string, number> => {
    const now = Date.now();
    const activeSlice = activeSliceRef.current;
    if (activeSlice) {
      const elapsed = Math.max(0, now - activeSlice.startedAt);
      accumulatedMsRef.current[activeSlice.id] =
        (accumulatedMsRef.current[activeSlice.id] ?? 0) + elapsed;
      activeSlice.startedAt = now;
    }

    const snapshot: Record<string, number> = {};
    for (const [id, ms] of Object.entries(accumulatedMsRef.current)) {
      snapshot[id] = Math.round(ms / 1000);
    }
    return snapshot;
  }, []);

  const flushQuestionTime = useCallback((): Record<string, number> => {
    const snapshot = snapshotMsRef();
    setTimeSpent(snapshot);
    return snapshot;
  }, [snapshotMsRef]);

  const effectiveQuestionPaused = isQuestionPaused || isPaused;

  useEffect(() => {
    snapshotMsRef();
    activeSliceRef.current = null;

    if (!activeQuestionId || effectiveQuestionPaused) return;
    activeSliceRef.current = { id: activeQuestionId, startedAt: Date.now() };

    const intervalId = window.setInterval(() => {
      setTimeSpent(snapshotMsRef());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
      snapshotMsRef();
      activeSliceRef.current = null;
    };
  }, [activeQuestionId, effectiveQuestionPaused, snapshotMsRef]);

  useEffect(() => {
    if (!isSimulation || !sectionKey || sectionDurationSeconds <= 0) return;

    if (remainingMsMapRef.current[sectionKey] === undefined) {
      const startSeconds =
        initialSectionRemaining && initialSectionRemaining.key === sectionKey
          ? initialSectionRemaining.seconds
          : sectionDurationSeconds;
      remainingMsMapRef.current[sectionKey] = Math.max(1, startSeconds) * 1000;
    }

    if (isPaused) return;

    // Reset tick anchor before interval starts so background time is never deducted.
    let lastTickAt = Date.now();
    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const delta = Math.max(0, now - lastTickAt);
      lastTickAt = now;

      const nextMs = Math.max(0, (remainingMsMapRef.current[sectionKey] ?? 0) - delta);
      remainingMsMapRef.current[sectionKey] = nextMs;
      const left = Math.max(0, Math.ceil(nextMs / 1000));
      setCountdown({ key: sectionKey, seconds: left });

      if (left <= 0 && expiredKeyRef.current !== sectionKey) {
        expiredKeyRef.current = sectionKey;
        window.clearInterval(intervalId);
        onExpireRef.current();
      }
    }, 250);

    return () => {
      window.clearInterval(intervalId);
      const now = Date.now();
      const delta = Math.max(0, now - lastTickAt);
      remainingMsMapRef.current[sectionKey] = Math.max(
        0,
        (remainingMsMapRef.current[sectionKey] ?? 0) - delta,
      );
    };
  }, [
    isSimulation,
    isPaused,
    sectionKey,
    sectionDurationSeconds,
    initialSectionRemaining,
  ]);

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

  return { timeSpent: effectiveTimeSpent, remainingSeconds, flushQuestionTime };
}

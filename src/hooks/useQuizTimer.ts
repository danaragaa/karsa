import { useCallback, useEffect, useRef, useState } from 'react';

interface UseQuizTimerParams {
  activeQuestionId: string | null;
  isQuestionPaused: boolean;
  isSimulation: boolean;
  sectionKey: string;
  sectionDurationSeconds: number;
  onSectionExpire: () => void;
}

export function useQuizTimer({
  activeQuestionId,
  isQuestionPaused,
  isSimulation,
  sectionKey,
  sectionDurationSeconds,
  onSectionExpire,
}: UseQuizTimerParams) {
  const accumulatedMsRef = useRef<Record<string, number>>({});
  const activeSliceRef = useRef<{ id: string; startedAt: number } | null>(null);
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

  useEffect(() => {
    snapshotMsRef();
    activeSliceRef.current = null;

    if (!activeQuestionId || isQuestionPaused) return;
    activeSliceRef.current = { id: activeQuestionId, startedAt: Date.now() };

    const intervalId = window.setInterval(() => {
      setTimeSpent(snapshotMsRef());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
      snapshotMsRef();
      activeSliceRef.current = null;
    };
  }, [activeQuestionId, isQuestionPaused, snapshotMsRef]);

  useEffect(() => {
    if (!isSimulation || !sectionKey || sectionDurationSeconds <= 0) return;

    const deadline = Date.now() + sectionDurationSeconds * 1000;
    const intervalId = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setCountdown({ key: sectionKey, seconds: left });
      if (left <= 0 && expiredKeyRef.current !== sectionKey) {
        expiredKeyRef.current = sectionKey;
        window.clearInterval(intervalId);
        onExpireRef.current();
      }
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [isSimulation, sectionKey, sectionDurationSeconds]);

  const remainingSeconds =
    countdown.key === sectionKey ? countdown.seconds : sectionDurationSeconds;

  return { timeSpent, remainingSeconds, flushQuestionTime };
}

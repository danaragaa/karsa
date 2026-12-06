export interface InitialSectionRemaining {
  key: string;
  seconds: number;
  deadlineMs?: number | null;
}

export interface ActiveQuestionSlice {
  id: string;
  startedAt: number;
}

export function computeRemainingMs(deadlineMs: number, nowMs: number): number {
  return Math.max(0, deadlineMs - nowMs);
}

export function computeRemainingSeconds(deadlineMs: number, nowMs: number): number {
  return Math.max(0, Math.ceil(computeRemainingMs(deadlineMs, nowMs) / 1000));
}

export function resolveInitialDeadlineMs(
  durationSeconds: number,
  initialRemaining: InitialSectionRemaining | null,
  sectionKey: string,
  nowMs: number,
): number {
  const maxDurationMs = Math.max(1, Math.round(durationSeconds)) * 1000;
  if (initialRemaining && initialRemaining.key === sectionKey) {
    if (
      typeof initialRemaining.deadlineMs === 'number' &&
      Number.isFinite(initialRemaining.deadlineMs)
    ) {
      return Math.min(nowMs + maxDurationMs, Math.max(nowMs, initialRemaining.deadlineMs));
    }
    const clampedSec = Math.min(
      Math.max(1, Math.round(durationSeconds)),
      Math.max(1, Math.round(initialRemaining.seconds)),
    );
    return nowMs + clampedSec * 1000;
  }
  return nowMs + maxDurationMs;
}

export function accumulateQuestionSlice(
  accumulatedMs: Record<string, number>,
  slice: ActiveQuestionSlice | null,
  nowMs: number,
): {
  nextAccumulatedMs: Record<string, number>;
  snapshotSeconds: Record<string, number>;
} {
  const nextAccumulatedMs: Record<string, number> = { ...accumulatedMs };
  if (slice) {
    const elapsed = Math.max(0, nowMs - slice.startedAt);
    nextAccumulatedMs[slice.id] = (nextAccumulatedMs[slice.id] ?? 0) + elapsed;
  }
  const snapshotSeconds: Record<string, number> = {};
  for (const [id, ms] of Object.entries(nextAccumulatedMs)) {
    snapshotSeconds[id] = Math.round(ms / 1000);
  }
  return { nextAccumulatedMs, snapshotSeconds };
}

import type { SubtestCode, SubtestSection } from '../types/snbt';
import { SNPMB_TARGET_SECONDS_PER_QUESTION } from './pacing-benchmark.ts';

export interface InitialSectionRemaining {
  key: string;
  seconds: number;
  deadlineMs?: number | null;
}

export interface ActiveQuestionSlice {
  id: string;
  startedAt: number;
}

export interface SimulationClockState {
  hydrationKey: string;
  deadlines: Record<string, number>;
  pausedMs: Record<string, number>;
  expired: Set<string>;
}

export function createSimulationClockState(): SimulationClockState {
  return { hydrationKey: '', deadlines: {}, pausedMs: {}, expired: new Set() };
}

export function resolveSectionDurationSeconds(
  section: Pick<SubtestSection, 'code' | 'durationSeconds' | 'questions'> &
    Record<string, unknown>,
): number {
  const direct = section.durationSeconds;
  if (typeof direct === 'number' && Number.isFinite(direct) && direct > 0) {
    return Math.max(1, Math.round(direct));
  }
  const aliasSec = section.timeLimitSeconds;
  if (typeof aliasSec === 'number' && Number.isFinite(aliasSec) && aliasSec > 0) {
    return Math.max(1, Math.round(aliasSec));
  }
  const aliasMin = section.durationMinutes;
  if (typeof aliasMin === 'number' && Number.isFinite(aliasMin) && aliasMin > 0) {
    return Math.max(1, Math.round(aliasMin * 60));
  }
  const qCount =
    Array.isArray(section.questions) && section.questions.length > 0
      ? section.questions.length
      : 20;
  const perQuestion = SNPMB_TARGET_SECONDS_PER_QUESTION[section.code as SubtestCode] ?? 60;
  return Math.max(60, Math.round(qCount * perQuestion));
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
  const safeDuration =
    Number.isFinite(durationSeconds) && durationSeconds > 0
      ? Math.max(1, Math.round(durationSeconds))
      : 60;
  const maxDurationMs = safeDuration * 1000;
  if (initialRemaining && initialRemaining.key === sectionKey) {
    if (
      typeof initialRemaining.deadlineMs === 'number' &&
      Number.isFinite(initialRemaining.deadlineMs)
    ) {
      return Math.min(nowMs + maxDurationMs, Math.max(nowMs, initialRemaining.deadlineMs));
    }
    const clampedSec = Math.min(safeDuration, Math.max(1, Math.round(initialRemaining.seconds)));
    return nowMs + clampedSec * 1000;
  }
  return nowMs + maxDurationMs;
}

export function syncSimulationClock(
  state: SimulationClockState,
  params: {
    hydrationKey: string;
    sectionKey: string;
    durationSeconds: number;
    isPaused: boolean;
    initialRemaining: InitialSectionRemaining | null;
    nowMs: number;
  },
): { remainingSeconds: number; didExpireNow: boolean; activeDeadlineMs: number | null } {
  const { hydrationKey, sectionKey, durationSeconds, isPaused, initialRemaining, nowMs } = params;
  if (hydrationKey && state.hydrationKey !== hydrationKey) {
    state.hydrationKey = hydrationKey;
    state.deadlines = {};
    state.pausedMs = {};
    state.expired = new Set();
  }

  const safeDuration =
    Number.isFinite(durationSeconds) && durationSeconds > 0
      ? Math.max(1, Math.round(durationSeconds))
      : 60;
  if (!sectionKey) {
    return { remainingSeconds: safeDuration, didExpireNow: false, activeDeadlineMs: null };
  }

  if (isPaused) {
    const existingDeadline = state.deadlines[sectionKey];
    if (existingDeadline !== undefined) {
      state.pausedMs[sectionKey] = computeRemainingMs(existingDeadline, nowMs);
      delete state.deadlines[sectionKey];
    }
    const frozenMs = state.pausedMs[sectionKey] ?? safeDuration * 1000;
    return {
      remainingSeconds: Math.max(0, Math.ceil(frozenMs / 1000)),
      didExpireNow: false,
      activeDeadlineMs: null,
    };
  }

  if (state.deadlines[sectionKey] === undefined) {
    const pausedMs = state.pausedMs[sectionKey];
    if (pausedMs !== undefined) {
      state.deadlines[sectionKey] = nowMs + pausedMs;
      delete state.pausedMs[sectionKey];
    } else {
      state.deadlines[sectionKey] = resolveInitialDeadlineMs(
        safeDuration,
        initialRemaining,
        sectionKey,
        nowMs,
      );
    }
  }

  const deadlineMs = state.deadlines[sectionKey];
  const remainingSeconds = computeRemainingSeconds(deadlineMs, nowMs);
  let didExpireNow = false;
  if (remainingSeconds <= 0 && !state.expired.has(sectionKey)) {
    state.expired.add(sectionKey);
    didExpireNow = true;
  }

  return { remainingSeconds, didExpireNow, activeDeadlineMs: deadlineMs };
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

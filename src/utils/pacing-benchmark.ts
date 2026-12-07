import type { QuizSessionRecord, SubtestCode } from '../types/snbt';

export const SNPMB_TARGET_SECONDS_PER_QUESTION: Record<SubtestCode, number> = {
  PPU: 45,
  PU: 60,
  PK: 60,
  LBE: 60,
  PBM: 75,
  LBI: 85,
  PM: 127.5,
};

export function calculateSubtestDurationSeconds(
  code: SubtestCode,
  questionCount: number,
): number {
  const safeCount = Math.max(1, Math.trunc(questionCount));
  return Math.max(1, Math.round(safeCount * SNPMB_TARGET_SECONDS_PER_QUESTION[code]));
}

export type PaceStatus = 'ideal' | 'slightly_slow' | 'needs_speedup';

export interface SubtestPaceItem {
  subtest: SubtestCode;
  questionCount: number;
  totalTimeSeconds: number;
  actualAvgSeconds: number;
  targetSeconds: number;
  status: PaceStatus;
  statusLabel: string;
}

export function classifyPaceStatus(
  actualAvgSeconds: number,
  targetSeconds: number,
): { status: PaceStatus; label: string } {
  const safeActual = Number.isFinite(actualAvgSeconds) && actualAvgSeconds >= 0 ? actualAvgSeconds : 0;
  if (safeActual <= targetSeconds * 0.85) {
    return { status: 'ideal', label: 'Cepat' };
  }
  if (safeActual <= targetSeconds * 1.15) {
    return { status: 'slightly_slow', label: 'Pas' };
  }
  return { status: 'needs_speedup', label: 'Terlalu Lama' };
}

export function formatPaceSeconds(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const rounded = Math.round(safe * 10) / 10;
  return Number.isInteger(rounded)
    ? `${rounded} dtk`
    : `${rounded.toFixed(1).replace('.', ',')} dtk`;
}

export function computeSessionPacing(session: QuizSessionRecord): SubtestPaceItem[] {
  const attempts = Array.isArray(session.attempts) ? session.attempts : [];
  if (attempts.length === 0) return [];

  const order: SubtestCode[] = [];
  const buckets = new Map<SubtestCode, { count: number; totalSec: number }>();

  for (const attempt of attempts) {
    const safeSec =
      Number.isFinite(attempt.timeSpentSeconds) && attempt.timeSpentSeconds > 0
        ? attempt.timeSpentSeconds
        : 0;
    let bucket = buckets.get(attempt.subtest);
    if (!bucket) {
      bucket = { count: 0, totalSec: 0 };
      buckets.set(attempt.subtest, bucket);
      order.push(attempt.subtest);
    }
    bucket.count += 1;
    bucket.totalSec += safeSec;
  }

  return order.map((subtest) => {
    const bucket = buckets.get(subtest)!;
    const targetSeconds = SNPMB_TARGET_SECONDS_PER_QUESTION[subtest];
    const actualAvgSeconds =
      bucket.count > 0 ? Math.round((bucket.totalSec / bucket.count) * 10) / 10 : 0;
    const { status, label } = classifyPaceStatus(actualAvgSeconds, targetSeconds);

    return {
      subtest,
      questionCount: bucket.count,
      totalTimeSeconds: Math.round(bucket.totalSec),
      actualAvgSeconds,
      targetSeconds,
      status,
      statusLabel: label,
    };
  });
}

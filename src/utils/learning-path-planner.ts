import { LEARNING_PATH_ITEMS } from '../data/learning-path-pu-lbe-akhir.ts';
import {
  getActiveScheduleBlock,
  getBlockRank,
  getDaysUntilUtbk,
  type ScheduleBlock,
} from '../data/learning-path-schedule.ts';
import { TRACK_ORDER, type LearningItem, type LearningSubStep, type TrackId } from '../data/learning-path-types.ts';
import type { CapacityMode, LearningPathState, MasteryStatus } from './learning-path-store.ts';

const SEVEN_DAYS_MS = 7 * 86_400_000;

export interface ItemProgressSummary {
  checked: number;
  total: number;
  pct: number;
  mastery: MasteryStatus;
  nextSubStep: LearningSubStep | null;
  isComplete: boolean;
}

export interface TrackProgressSummary {
  track: TrackId;
  checked: number;
  total: number;
  pct: number;
}

export interface DailyQueueEntry {
  item: LearningItem;
  progress: ItemProgressSummary;
  isCarryOver: boolean;
}

export interface DailyQueueResult {
  activeBlock: ScheduleBlock;
  daysToUtbk: number;
  capacityMode: CapacityMode;
  entries: DailyQueueEntry[];
}

export function getItemProgress(item: LearningItem, state: LearningPathState): ItemProgressSummary {
  let checked = 0;
  let nextSubStep: LearningSubStep | null = null;
  for (const step of item.subSteps) {
    if (state.subStepChecks[step.id]?.checked) checked += 1;
    else if (!nextSubStep) nextSubStep = step;
  }
  const total = item.subSteps.length;
  const pct = total > 0 ? Math.round((checked / total) * 100) : 0;
  const mastery = state.masteryMap[item.id]?.status ?? 'todo';
  const isComplete = mastery === 'passed' || (total > 0 && checked >= total);
  return { checked, total, pct, mastery, nextSubStep, isComplete };
}

export function getOverallProgress(
  state: LearningPathState,
  items: readonly LearningItem[] = LEARNING_PATH_ITEMS,
) {
  const byTrackMap = new Map<TrackId, { checked: number; total: number }>();
  for (const t of TRACK_ORDER) byTrackMap.set(t, { checked: 0, total: 0 });

  let checkedSubSteps = 0;
  let totalSubSteps = 0;
  for (const item of items) {
    const p = getItemProgress(item, state);
    checkedSubSteps += p.checked;
    totalSubSteps += p.total;
    const bucket = byTrackMap.get(item.track);
    if (bucket) {
      bucket.checked += p.checked;
      bucket.total += p.total;
    }
  }

  const byTrack: TrackProgressSummary[] = TRACK_ORDER.map((track) => {
    const bucket = byTrackMap.get(track) ?? { checked: 0, total: 0 };
    return {
      track,
      checked: bucket.checked,
      total: bucket.total,
      pct: bucket.total > 0 ? Math.round((bucket.checked / bucket.total) * 100) : 0,
    };
  });

  return {
    checkedSubSteps,
    totalSubSteps,
    pct: totalSubSteps > 0 ? Math.round((checkedSubSteps / totalSubSteps) * 100) : 0,
    byTrack,
  };
}

function earliestWeekRank(item: LearningItem): number {
  let min = 99;
  for (const wId of item.weekIds) {
    const rank = getBlockRank(wId);
    if (rank < min) min = rank;
  }
  return min;
}

function compareCandidates(a: LearningItem, b: LearningItem, activeRank: number): number {
  const aRank = earliestWeekRank(a);
  const bRank = earliestWeekRank(b);
  const aDue = aRank <= activeRank ? 0 : 1;
  const bDue = bRank <= activeRank ? 0 : 1;
  if (aDue !== bDue) return aDue - bDue;
  if (aRank !== bRank) return aRank - bRank;
  const tDiff = TRACK_ORDER.indexOf(a.track) - TRACK_ORDER.indexOf(b.track);
  if (tDiff !== 0) return tDiff;
  return a.order - b.order;
}

function pickTopForTracks(
  allowedTracks: readonly TrackId[],
  state: LearningPathState,
  items: readonly LearningItem[],
  activeRank: number,
  excludeIds: Set<string>,
): LearningItem | null {
  const candidates = items.filter(
    (item) =>
      allowedTracks.includes(item.track) &&
      !excludeIds.has(item.id) &&
      !getItemProgress(item, state).isComplete,
  );
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => compareCandidates(a, b, activeRank));
  return candidates[0];
}

function pickNonHitungTrackOrder(
  tracks: readonly TrackId[],
  state: LearningPathState,
  items: readonly LearningItem[],
  activeRank: number,
  excludeIds: Set<string>,
): TrackId[] {
  const scored = tracks.map((track) => {
    const trackItems = items.filter((i) => i.track === track);
    let checked = 0;
    let total = 0;
    for (const item of trackItems) {
      const p = getItemProgress(item, state);
      checked += p.checked;
      total += p.total;
    }
    const pct = total > 0 ? checked / total : 1;
    const next = pickTopForTracks([track], state, items, activeRank, excludeIds);
    return {
      track,
      hasNext: next !== null,
      nextRank: next ? earliestWeekRank(next) : 99,
      pct,
    };
  });

  scored.sort((a, b) => {
    if (a.hasNext !== b.hasNext) return a.hasNext ? -1 : 1;
    const aDue = a.nextRank <= activeRank ? 0 : 1;
    const bDue = b.nextRank <= activeRank ? 0 : 1;
    if (aDue !== bDue) return aDue - bDue;
    if (a.pct !== b.pct) return a.pct - b.pct;
    return tracks.indexOf(a.track) - tracks.indexOf(b.track);
  });
  return scored.map((s) => s.track);
}

export function getDailyQueue(
  state: LearningPathState,
  todayStr: string,
  items: readonly LearningItem[] = LEARNING_PATH_ITEMS,
): DailyQueueResult {
  const activeBlock = getActiveScheduleBlock(todayStr, state.startDate);
  const activeRank = activeBlock.rank;
  const daysToUtbk = getDaysUntilUtbk(todayStr);
  const picked: LearningItem[] = [];
  const used = new Set<string>();

  const pushPick = (item: LearningItem | null) => {
    if (item && !used.has(item.id)) {
      picked.push(item);
      used.add(item.id);
    }
  };

  const targetCount = state.capacityMode === 'light' ? 1 : state.capacityMode === 'standard' ? 2 : 3;

  if (state.capacityMode === 'light') {
    pushPick(pickTopForTracks(TRACK_ORDER, state, items, activeRank, used));
  } else if (activeRank >= 9) {
    pushPick(pickTopForTracks(['akhir'], state, items, activeRank, used));
    while (picked.length < targetCount) {
      const next = pickTopForTracks(TRACK_ORDER, state, items, activeRank, used);
      if (!next) break;
      pushPick(next);
    }
  } else if (state.capacityMode === 'standard') {
    pushPick(pickTopForTracks(['hitung'], state, items, activeRank, used));
    const nonHitungOrder = pickNonHitungTrackOrder(['indo', 'pu', 'lbe'], state, items, activeRank, used);
    pushPick(pickTopForTracks(nonHitungOrder, state, items, activeRank, used));
    while (picked.length < targetCount) {
      const next = pickTopForTracks(TRACK_ORDER, state, items, activeRank, used);
      if (!next) break;
      pushPick(next);
    }
  } else {
    pushPick(pickTopForTracks(['hitung'], state, items, activeRank, used));
    const verbalOrder = pickNonHitungTrackOrder(['indo', 'pu'], state, items, activeRank, used);
    pushPick(pickTopForTracks(verbalOrder, state, items, activeRank, used));
    pushPick(pickTopForTracks(['lbe'], state, items, activeRank, used));
    while (picked.length < targetCount) {
      const next = pickTopForTracks(TRACK_ORDER, state, items, activeRank, used);
      if (!next) break;
      pushPick(next);
    }
  }

  return {
    activeBlock,
    daysToUtbk,
    capacityMode: state.capacityMode,
    entries: picked.map((item) => ({
      item,
      progress: getItemProgress(item, state),
      isCarryOver: earliestWeekRank(item) < activeRank,
    })),
  };
}

export function getDueReviewItems(
  state: LearningPathState,
  nowMs: number = Date.now(),
  items: readonly LearningItem[] = LEARNING_PATH_ITEMS,
): LearningItem[] {
  return items.filter((item) => {
    const entry = state.masteryMap[item.id];
    return Boolean(entry && entry.status === 'learning' && nowMs - entry.updatedAt >= SEVEN_DAYS_MS);
  });
}

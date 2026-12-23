import { DEFAULT_STUDY_START_DATE } from '../data/learning-path-schedule.ts';
import {
  isValidLocalDateString,
  markAtomicCheckIn,
  type StorageLike,
} from './atomic-habits-store.ts';
import { scheduleCloudPush } from './cloud-sync-trigger.ts';
import {
  createEmptyLearningPathState,
  isValidHttpUrl,
  normalizeLearningPathState,
} from './learning-path-sanitize.ts';

export { createEmptyLearningPathState, isValidHttpUrl, normalizeLearningPathState };

export const LEARNING_PATH_STORAGE_KEY = 'karsa.learningPath.v1';

export type CapacityMode = 'light' | 'standard' | 'full';
export type MasteryStatus = 'todo' | 'learning' | 'passed';

export interface SubStepCheckEntry {
  checked: boolean;
  updatedAt: number;
}

export interface MasteryEntry {
  status: MasteryStatus;
  updatedAt: number;
}

export interface NoteEntry {
  text: string;
  updatedAt: number;
}

export interface LinkEntry {
  url: string;
  updatedAt: number;
}

export interface LearningPathState {
  startDate: string;
  capacityMode: CapacityMode;
  subStepChecks: Record<string, SubStepCheckEntry>;
  masteryMap: Record<string, MasteryEntry>;
  feynmanNotes: Record<string, NoteEntry>;
  customLinks: Record<string, LinkEntry>;
  updatedAt: number;
}

const memoryFallback = new Map<string, string>();

function getStorage(customStorage?: StorageLike): StorageLike {
  if (customStorage) return customStorage;
  if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  return {
    getItem: (k) => memoryFallback.get(k) ?? null,
    setItem: (k, v) => { memoryFallback.set(k, v); },
  };
}

export function loadLearningPath(customStorage?: StorageLike): LearningPathState {
  try {
    const raw = getStorage(customStorage).getItem(LEARNING_PATH_STORAGE_KEY);
    if (!raw) return createEmptyLearningPathState();
    return normalizeLearningPathState(JSON.parse(raw));
  } catch {
    return createEmptyLearningPathState();
  }
}

export function persistLearningPath(
  state: LearningPathState,
  customStorage?: StorageLike,
): LearningPathState {
  const safe = normalizeLearningPathState(state);
  try {
    getStorage(customStorage).setItem(LEARNING_PATH_STORAGE_KEY, JSON.stringify(safe));
    if (!customStorage && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('karsa:learning-path-updated'));
    }
  } catch {
    // Ignore storage quota errors safely.
  }
  return safe;
}

/** Echo-safe writer used when applying merged cloud snapshots. */
export function applyCloudLearningPathState(
  state: LearningPathState,
  customStorage?: StorageLike,
): LearningPathState {
  return persistLearningPath(state, customStorage);
}

export function setLearningStartDate(
  dateStr: string,
  customStorage?: StorageLike,
  nowMs = Date.now(),
): LearningPathState {
  const current = loadLearningPath(customStorage);
  const startDate = isValidLocalDateString(dateStr) ? dateStr.trim() : DEFAULT_STUDY_START_DATE;
  const saved = persistLearningPath({ ...current, startDate, updatedAt: nowMs }, customStorage);
  if (!customStorage) scheduleCloudPush();
  return saved;
}

export function setLearningCapacityMode(
  capacityMode: CapacityMode,
  customStorage?: StorageLike,
  nowMs = Date.now(),
): LearningPathState {
  const current = loadLearningPath(customStorage);
  const saved = persistLearningPath({ ...current, capacityMode, updatedAt: nowMs }, customStorage);
  if (!customStorage) scheduleCloudPush();
  return saved;
}

export function toggleLearningSubStep(
  subStepId: string,
  forcedChecked?: boolean,
  customStorage?: StorageLike,
  nowMs = Date.now(),
): LearningPathState {
  const current = loadLearningPath(customStorage);
  const prev = current.subStepChecks[subStepId]?.checked ?? false;
  const nextChecked = forcedChecked ?? !prev;
  const saved = persistLearningPath(
    {
      ...current,
      subStepChecks: {
        ...current.subStepChecks,
        [subStepId]: { checked: nextChecked, updatedAt: nowMs },
      },
      updatedAt: nowMs,
    },
    customStorage,
  );
  if (!customStorage) {
    if (nextChecked) markAtomicCheckIn();
    scheduleCloudPush();
  }
  return saved;
}

export function setLearningItemMastery(
  itemId: string,
  status: MasteryStatus,
  customStorage?: StorageLike,
  nowMs = Date.now(),
): LearningPathState {
  const current = loadLearningPath(customStorage);
  const saved = persistLearningPath(
    {
      ...current,
      masteryMap: {
        ...current.masteryMap,
        [itemId]: { status, updatedAt: nowMs },
      },
      updatedAt: nowMs,
    },
    customStorage,
  );
  if (!customStorage) scheduleCloudPush();
  return saved;
}

export function saveLearningFeynmanNote(
  itemId: string,
  text: string,
  customStorage?: StorageLike,
  nowMs = Date.now(),
): LearningPathState {
  const current = loadLearningPath(customStorage);
  const saved = persistLearningPath(
    {
      ...current,
      feynmanNotes: {
        ...current.feynmanNotes,
        [itemId]: { text: text.slice(0, 600), updatedAt: nowMs },
      },
      updatedAt: nowMs,
    },
    customStorage,
  );
  if (!customStorage) scheduleCloudPush();
  return saved;
}

export function saveLearningCustomLink(
  itemId: string,
  rawUrl: string,
  customStorage?: StorageLike,
  nowMs = Date.now(),
): { ok: true; state: LearningPathState } | { ok: false; error: string } {
  const trimmed = rawUrl.trim();
  if (trimmed && !isValidHttpUrl(trimmed)) {
    return { ok: false, error: 'Tautan wajib diawali http:// atau https:// yang valid.' };
  }
  const current = loadLearningPath(customStorage);
  const state = persistLearningPath(
    {
      ...current,
      customLinks: {
        ...current.customLinks,
        [itemId]: { url: trimmed, updatedAt: nowMs },
      },
      updatedAt: nowMs,
    },
    customStorage,
  );
  if (!customStorage) scheduleCloudPush();
  return { ok: true, state };
}

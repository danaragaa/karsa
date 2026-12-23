import type { StorageLike } from './atomic-habits-store.ts';

export const LEARNING_VIEW_STORAGE_KEY = 'karsa.learningViewMode.v1';

export type LearningViewMode = 'cards' | 'journey';

const memoryFallback = new Map<string, string>();

function getStorage(customStorage?: StorageLike): StorageLike {
  if (customStorage) return customStorage;
  if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  return {
    getItem: (k) => memoryFallback.get(k) ?? null,
    setItem: (k, v) => { memoryFallback.set(k, v); },
  };
}

export function loadLearningViewMode(customStorage?: StorageLike): LearningViewMode {
  try {
    const raw = getStorage(customStorage).getItem(LEARNING_VIEW_STORAGE_KEY);
    return raw === 'cards' ? 'cards' : 'journey';
  } catch {
    return 'journey';
  }
}

export function saveLearningViewMode(
  mode: LearningViewMode,
  customStorage?: StorageLike,
): LearningViewMode {
  try {
    getStorage(customStorage).setItem(LEARNING_VIEW_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota restrictions safely.
  }
  return mode;
}

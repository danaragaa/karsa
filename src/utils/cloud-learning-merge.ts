import {
  normalizeLearningPathState,
  type LearningPathState,
} from './learning-path-store.ts';

export type CloudLearningPathDoc = LearningPathState;

function mergeTimestampedMap<T extends { updatedAt: number }>(
  localMap: Readonly<Record<string, T>>,
  remoteMap: Readonly<Record<string, T>>,
): Record<string, T> {
  const out: Record<string, T> = {};
  const keys = new Set<string>([...Object.keys(localMap), ...Object.keys(remoteMap)]);
  for (const key of keys) {
    const local = localMap[key];
    const remote = remoteMap[key];
    if (local && !remote) out[key] = local;
    else if (!local && remote) out[key] = remote;
    else if (local && remote) {
      out[key] = remote.updatedAt > local.updatedAt ? remote : local;
    }
  }
  return out;
}

function areMapsEqual<T>(
  a: Readonly<Record<string, T>>,
  b: Readonly<Record<string, T>>,
  eq: (x: T, y: T) => boolean,
): boolean {
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  for (const k of aKeys) {
    if (!(k in b) || !eq(a[k], b[k])) return false;
  }
  return true;
}

function areLearningStatesEqual(a: LearningPathState, b: LearningPathState): boolean {
  return (
    a.startDate === b.startDate &&
    a.capacityMode === b.capacityMode &&
    a.updatedAt === b.updatedAt &&
    areMapsEqual(a.subStepChecks, b.subStepChecks, (x, y) => x.checked === y.checked && x.updatedAt === y.updatedAt) &&
    areMapsEqual(a.masteryMap, b.masteryMap, (x, y) => x.status === y.status && x.updatedAt === y.updatedAt) &&
    areMapsEqual(a.feynmanNotes, b.feynmanNotes, (x, y) => x.text === y.text && x.updatedAt === y.updatedAt) &&
    areMapsEqual(a.customLinks, b.customLinks, (x, y) => x.url === y.url && x.updatedAt === y.updatedAt)
  );
}

/** Per-key newest-wins merge so checking different sub-steps on HP and laptop never overwrites each other. */
export function mergeLearningPath(
  localRaw: LearningPathState,
  remoteRaw: Partial<CloudLearningPathDoc> | null,
  fallbackNow = Date.now(),
): {
  merged: CloudLearningPathDoc;
  shouldUpdateLocal: boolean;
  shouldPushRemote: boolean;
} {
  const localDoc = normalizeLearningPathState(localRaw);

  if (!remoteRaw) {
    const stamped: CloudLearningPathDoc = {
      ...localDoc,
      updatedAt: localDoc.updatedAt || fallbackNow,
    };
    return {
      merged: stamped,
      shouldUpdateLocal: !areLearningStatesEqual(stamped, localDoc),
      shouldPushRemote: true,
    };
  }

  const remoteDoc = normalizeLearningPathState(remoteRaw);
  const useRemotePrefs = remoteDoc.updatedAt > localDoc.updatedAt;
  const merged: CloudLearningPathDoc = {
    startDate: useRemotePrefs ? remoteDoc.startDate : localDoc.startDate,
    capacityMode: useRemotePrefs ? remoteDoc.capacityMode : localDoc.capacityMode,
    subStepChecks: mergeTimestampedMap(localDoc.subStepChecks, remoteDoc.subStepChecks),
    masteryMap: mergeTimestampedMap(localDoc.masteryMap, remoteDoc.masteryMap),
    feynmanNotes: mergeTimestampedMap(localDoc.feynmanNotes, remoteDoc.feynmanNotes),
    customLinks: mergeTimestampedMap(localDoc.customLinks, remoteDoc.customLinks),
    updatedAt: Math.max(localDoc.updatedAt, remoteDoc.updatedAt),
  };

  return {
    merged,
    shouldUpdateLocal: !areLearningStatesEqual(merged, localDoc),
    shouldPushRemote: !areLearningStatesEqual(merged, remoteDoc),
  };
}

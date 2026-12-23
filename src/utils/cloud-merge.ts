import type { ErrorBankItem, QuestionPackage, QuizSessionRecord } from '../types/snbt';
import type { AtomicHabitsState } from './atomic-habits-store.ts';
import {
  isValidLocalDateString,
  normalizeAtomicHabitsState,
} from './atomic-habits-store.ts';

export { mergeLearningPath, type CloudLearningPathDoc } from './cloud-learning-merge.ts';
export interface VersionedEnvelope<TData> {
  key: string;
  data: TData | null;
  updatedAt: number;
  deletedAt?: number;
}

export interface MergePlan<TData> {
  toUpsertLocal: VersionedEnvelope<TData>[];
  toDeleteLocal: VersionedEnvelope<TData>[];
  toPushRemote: VersionedEnvelope<TData>[];
}

export type CloudPackageDoc = VersionedEnvelope<QuestionPackage>;
export type CloudSessionDoc = VersionedEnvelope<Omit<QuizSessionRecord, 'id'>>;
export type CloudErrorBankDoc = VersionedEnvelope<ErrorBankItem>;

export interface CloudAtomicDoc extends AtomicHabitsState {
  updatedAt: number;
}

export function sanitizeForFirestore<T>(value: T): T {
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (const item of value) {
      if (item !== undefined && typeof item !== 'function' && typeof item !== 'symbol') {
        out.push(sanitizeForFirestore(item));
      }
    }
    return out as unknown as T;
  }
  if (value && typeof value === 'object') {
    if (value instanceof Date) return value.toISOString() as unknown as T;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined && typeof v !== 'function' && typeof v !== 'symbol') {
        out[k] = sanitizeForFirestore(v);
      }
    }
    return out as T;
  }
  if (typeof value === 'number' && !Number.isFinite(value)) {
    return null as unknown as T;
  }
  return value;
}

export function encodeCloudDocId(rawId: string): string {
  const safe = rawId.trim().replace(/\//g, '_s_');
  if (!safe || safe === '.' || safe === '..' || /^__.*__$/.test(safe)) {
    return `doc_${safe || 'x'}`;
  }
  return safe.slice(0, 240);
}

function fnv1aHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function makeCloudSessionId(
  session: Pick<QuizSessionRecord, 'packageId' | 'completedAt' | 'mode'>,
): string {
  const pkgSlug =
    session.packageId
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '')
      .slice(0, 24) || 'pkg';
  const timeSlug =
    session.completedAt
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 18) || 't0';
  const fingerprint = `${session.packageId}::${session.completedAt}::${session.mode}`;
  return `ses_${pkgSlug}_${timeSlug}_${fnv1aHex(fingerprint)}`;
}

export function effectiveDocTimestamp(doc: { updatedAt: number; deletedAt?: number }): number {
  return Math.max(doc.updatedAt || 0, doc.deletedAt || 0);
}

/** Newest-wins merge across local & remote collections, respecting soft-delete tombstones. */
export function mergeVersionedRecords<TData>(
  localMap: ReadonlyMap<string, VersionedEnvelope<TData>>,
  remoteMap: ReadonlyMap<string, VersionedEnvelope<TData>>,
): MergePlan<TData> {
  const allKeys = new Set<string>([...localMap.keys(), ...remoteMap.keys()]);
  const toUpsertLocal: VersionedEnvelope<TData>[] = [];
  const toDeleteLocal: VersionedEnvelope<TData>[] = [];
  const toPushRemote: VersionedEnvelope<TData>[] = [];

  for (const key of allKeys) {
    const local = localMap.get(key);
    const remote = remoteMap.get(key);

    if (local && !remote) {
      if (!local.deletedAt && local.data !== null) {
        toPushRemote.push(local);
      }
      continue;
    }

    if (!local && remote) {
      if (!remote.deletedAt && remote.data !== null) {
        toUpsertLocal.push(remote);
      } else if (remote.deletedAt) {
        toDeleteLocal.push(remote);
      }
      continue;
    }

    if (!local || !remote) continue;

    const localTs = effectiveDocTimestamp(local);
    const remoteTs = effectiveDocTimestamp(remote);

    if (remoteTs > localTs) {
      if (remote.deletedAt) {
        if (!local.deletedAt) toDeleteLocal.push(remote);
      } else if (remote.data !== null) {
        toUpsertLocal.push(remote);
      }
    } else if (localTs > remoteTs) {
      toPushRemote.push(local);
    } else if (Boolean(local.deletedAt) !== Boolean(remote.deletedAt)) {
      if (remote.deletedAt) toDeleteLocal.push(remote);
      else toPushRemote.push(local);
    }
  }

  return { toUpsertLocal, toDeleteLocal, toPushRemote };
}

function areDatesEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function areAtomicDocsEqual(a: CloudAtomicDoc, b: CloudAtomicDoc): boolean {
  return (
    a.identityText === b.identityText &&
    a.habitStackCue === b.habitStackCue &&
    a.habitStackAction === b.habitStackAction &&
    a.totalVotes === b.totalVotes &&
    a.updatedAt === b.updatedAt &&
    areDatesEqual(a.completedDates, b.completedDates)
  );
}

/** Merge Atomic Habits with union of completedDates, monotonic max totalVotes, and newest profile text. */
export function mergeAtomicHabits(
  localRaw: AtomicHabitsState,
  remoteRaw: Partial<CloudAtomicDoc> | null,
  fallbackNow = Date.now(),
): {
  merged: CloudAtomicDoc;
  shouldUpdateLocal: boolean;
  shouldPushRemote: boolean;
} {
  const localNorm = normalizeAtomicHabitsState(localRaw);
  const localDoc: CloudAtomicDoc = {
    ...localNorm,
    updatedAt: localNorm.updatedAt ?? 0,
  };

  if (!remoteRaw) {
    const stamped: CloudAtomicDoc = {
      ...localDoc,
      updatedAt: localDoc.updatedAt || fallbackNow,
    };
    return {
      merged: stamped,
      shouldUpdateLocal: !areAtomicDocsEqual(stamped, localDoc),
      shouldPushRemote: true,
    };
  }

  const remoteNorm = normalizeAtomicHabitsState(remoteRaw);
  const remoteDoc: CloudAtomicDoc = {
    ...remoteNorm,
    updatedAt:
      typeof remoteRaw.updatedAt === 'number' && Number.isFinite(remoteRaw.updatedAt) && remoteRaw.updatedAt >= 0
        ? Math.trunc(remoteRaw.updatedAt)
        : 0,
  };

  const mergedDatesSet = new Set<string>();
  for (const d of [...localDoc.completedDates, ...remoteDoc.completedDates]) {
    if (isValidLocalDateString(d)) mergedDatesSet.add(d);
  }
  const completedDates = Array.from(mergedDatesSet).sort().slice(-90);
  const totalVotes = Math.max(localDoc.totalVotes, remoteDoc.totalVotes, completedDates.length);

  const useRemoteText = remoteDoc.updatedAt > localDoc.updatedAt;
  const textSource = useRemoteText ? remoteDoc : localDoc;
  const updatedAt = Math.max(localDoc.updatedAt, remoteDoc.updatedAt);

  const merged: CloudAtomicDoc = {
    identityText: textSource.identityText,
    habitStackCue: textSource.habitStackCue,
    habitStackAction: textSource.habitStackAction,
    completedDates,
    totalVotes,
    updatedAt,
  };

  return {
    merged,
    shouldUpdateLocal: !areAtomicDocsEqual(merged, localDoc),
    shouldPushRemote: !areAtomicDocsEqual(merged, remoteDoc),
  };
}

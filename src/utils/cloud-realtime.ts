import { collection, doc, onSnapshot, type Firestore } from 'firebase/firestore';
import { db } from '../db/database.ts';
import { loadAtomicHabits } from './atomic-habits-store.ts';
import { applyRemotePlansToLocal } from './cloud-local-apply.ts';
import {
  mergeAtomicHabits,
  mergeLearningPath,
  mergeVersionedRecords,
  type CloudErrorBankDoc,
  type CloudPackageDoc,
  type CloudSessionDoc,
  type MergePlan,
} from './cloud-merge.ts';
import {
  buildLocalCloudMaps,
  parseRemoteAtomicDoc,
  parseRemoteErrorDoc,
  parseRemoteLearningPathDoc,
  parseRemotePackageDoc,
  parseRemoteSessionDoc,
} from './cloud-serializers.ts';
import { loadLocalSyncMeta, recordSyncCompletedAt } from './cloud-sync-meta.ts';
import { patchCloudSyncStatus } from './cloud-sync-status.ts';
import { isCloudEchoGuardActive } from './cloud-sync-trigger.ts';
import { loadLearningPath } from './learning-path-store.ts';

function emptyPlan<T>(): MergePlan<T> {
  return { toUpsertLocal: [], toDeleteLocal: [], toPushRemote: [] };
}

export function attachCloudRealtimeListeners(
  firestore: Firestore,
  uid: string,
  onSyncError: (err: unknown) => void,
  onNeedPush: () => void,
): () => void {
  const unsubs: Array<() => void> = [];

  const markSynced = () => {
    const now = Date.now();
    recordSyncCompletedAt(now);
    patchCloudSyncStatus({ status: 'synced', lastSyncedAt: now, errorMessage: null });
  };

  unsubs.push(
    onSnapshot(
      collection(firestore, 'users', uid, 'packages'),
      (snap) => {
        if (snap.metadata.hasPendingWrites || isCloudEchoGuardActive()) return;
        const remoteMap = new Map<string, CloudPackageDoc>();
        snap.forEach((d) => {
          const parsed = parseRemotePackageDoc(d.id, d.data() as Record<string, unknown>);
          if (parsed) remoteMap.set(parsed.key, parsed);
        });
        void db.packages.toArray().then(async (rawPackages) => {
          const localMap = buildLocalCloudMaps(rawPackages, [], [], loadLocalSyncMeta()).pkgMap;
          const pkgPlan = mergeVersionedRecords(localMap, remoteMap);
          if (pkgPlan.toUpsertLocal.length > 0 || pkgPlan.toDeleteLocal.length > 0) {
            await applyRemotePlansToLocal({
              pkgPlan,
              sessionPlan: emptyPlan(),
              errorPlan: emptyPlan(),
              sessionsByCloudId: new Map(),
            });
            markSynced();
          }
        }).catch(onSyncError);
      },
      onSyncError,
    ),
  );

  unsubs.push(
    onSnapshot(
      collection(firestore, 'users', uid, 'sessions'),
      (snap) => {
        if (snap.metadata.hasPendingWrites || isCloudEchoGuardActive()) return;
        const remoteMap = new Map<string, CloudSessionDoc>();
        snap.forEach((d) => {
          const parsed = parseRemoteSessionDoc(d.id, d.data() as Record<string, unknown>);
          if (parsed) remoteMap.set(parsed.key, parsed);
        });
        void db.sessions.toArray().then(async (rawSessions) => {
          const local = buildLocalCloudMaps([], rawSessions, [], loadLocalSyncMeta());
          const sessionPlan = mergeVersionedRecords(local.sessionMap, remoteMap);
          if (sessionPlan.toUpsertLocal.length > 0 || sessionPlan.toDeleteLocal.length > 0) {
            await applyRemotePlansToLocal({
              pkgPlan: emptyPlan(),
              sessionPlan,
              errorPlan: emptyPlan(),
              sessionsByCloudId: local.sessionsByCloudId,
            });
            markSynced();
          }
        }).catch(onSyncError);
      },
      onSyncError,
    ),
  );

  unsubs.push(
    onSnapshot(
      collection(firestore, 'users', uid, 'errorBank'),
      (snap) => {
        if (snap.metadata.hasPendingWrites || isCloudEchoGuardActive()) return;
        const remoteMap = new Map<string, CloudErrorBankDoc>();
        snap.forEach((d) => {
          const parsed = parseRemoteErrorDoc(d.id, d.data() as Record<string, unknown>);
          if (parsed) remoteMap.set(parsed.key, parsed);
        });
        void db.errorBank.toArray().then(async (rawErrors) => {
          const localMap = buildLocalCloudMaps([], [], rawErrors, loadLocalSyncMeta()).errorMap;
          const errorPlan = mergeVersionedRecords(localMap, remoteMap);
          if (errorPlan.toUpsertLocal.length > 0 || errorPlan.toDeleteLocal.length > 0) {
            await applyRemotePlansToLocal({
              pkgPlan: emptyPlan(),
              sessionPlan: emptyPlan(),
              errorPlan,
              sessionsByCloudId: new Map(),
            });
            markSynced();
          }
        }).catch(onSyncError);
      },
      onSyncError,
    ),
  );

  unsubs.push(
    onSnapshot(
      doc(firestore, 'users', uid, 'meta', 'atomicHabits'),
      (snap) => {
        if (snap.metadata.hasPendingWrites || isCloudEchoGuardActive()) return;
        const remoteAtomic = snap.exists()
          ? parseRemoteAtomicDoc(snap.data() as Record<string, unknown>)
          : null;
        if (!remoteAtomic) return;
        const atomicMerge = mergeAtomicHabits(loadAtomicHabits(), remoteAtomic);
        if (atomicMerge.shouldUpdateLocal) {
          void applyRemotePlansToLocal({
            pkgPlan: emptyPlan(),
            sessionPlan: emptyPlan(),
            errorPlan: emptyPlan(),
            sessionsByCloudId: new Map(),
            atomicDoc: atomicMerge.merged,
          }).then(() => {
            markSynced();
            if (atomicMerge.shouldPushRemote) onNeedPush();
          }).catch(onSyncError);
        }
      },
      onSyncError,
    ),
  );

  unsubs.push(
    onSnapshot(
      doc(firestore, 'users', uid, 'meta', 'learningPath'),
      (snap) => {
        if (snap.metadata.hasPendingWrites || isCloudEchoGuardActive()) return;
        const remoteLp = snap.exists()
          ? parseRemoteLearningPathDoc(snap.data() as Record<string, unknown>)
          : null;
        if (!remoteLp) return;
        const lpMerge = mergeLearningPath(loadLearningPath(), remoteLp);
        if (lpMerge.shouldUpdateLocal) {
          void applyRemotePlansToLocal({
            pkgPlan: emptyPlan(),
            sessionPlan: emptyPlan(),
            errorPlan: emptyPlan(),
            sessionsByCloudId: new Map(),
            learningPathDoc: lpMerge.merged,
          }).then(() => {
            markSynced();
            if (lpMerge.shouldPushRemote) onNeedPush();
          }).catch(onSyncError);
        }
      },
      onSyncError,
    ),
  );

  return () => {
    for (const unsub of unsubs) unsub();
  };
}

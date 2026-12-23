import type { Firestore } from 'firebase/firestore';
import { collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '../db/database.ts';
import { loadAtomicHabits } from './atomic-habits-store.ts';
import { applyRemotePlansToLocal } from './cloud-local-apply.ts';
import {
  encodeCloudDocId,
  mergeAtomicHabits,
  mergeLearningPath,
  mergeVersionedRecords,
  type CloudAtomicDoc,
  type CloudErrorBankDoc,
  type CloudLearningPathDoc,
  type CloudPackageDoc,
  type CloudSessionDoc,
} from './cloud-merge.ts';
import {
  buildLocalCloudMaps,
  parseRemoteAtomicDoc,
  parseRemoteErrorDoc,
  parseRemoteLearningPathDoc,
  parseRemotePackageDoc,
  parseRemoteSessionDoc,
  serializeAtomicForCloud,
  serializeErrorForCloud,
  serializeLearningPathForCloud,
  serializePackageForCloud,
  serializeSessionForCloud,
} from './cloud-serializers.ts';
import { loadLocalSyncMeta, recordSyncCompletedAt, type LocalSyncMeta } from './cloud-sync-meta.ts';
import { loadLearningPath } from './learning-path-store.ts';

export interface RemoteDatasetMaps {
  pkgMap: Map<string, CloudPackageDoc>;
  sessionMap: Map<string, CloudSessionDoc>;
  errorMap: Map<string, CloudErrorBankDoc>;
  atomic: Partial<CloudAtomicDoc> | null;
  learningPath: Partial<CloudLearningPathDoc> | null;
}

export function translateFirestoreError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
      ? err.code
      : '';
  switch (code) {
    case 'permission-denied':
      return 'Izin Firestore ditolak. Pastikan aturan keamanan akun sudah aktif.';
    case 'unavailable':
      return 'Koneksi ke server terputus. Perubahan disimpan lokal dan akan disinkronkan otomatis.';
    case 'resource-exhausted':
      return 'Ukuran data paket atau kuota tulis harian melebihi batas Firestore.';
    case 'unauthenticated':
      return 'Sesi akun berakhir. Silakan masuk ulang di Pengaturan.';
    default:
      if (err instanceof Error && err.message) return err.message;
      return 'Gagal menyinkronkan data dengan cloud.';
  }
}

export async function fetchRemoteDataset(firestore: Firestore, uid: string): Promise<RemoteDatasetMaps> {
  const [pkgSnap, sesSnap, errSnap, atomicSnap, lpSnap] = await Promise.all([
    getDocs(collection(firestore, 'users', uid, 'packages')),
    getDocs(collection(firestore, 'users', uid, 'sessions')),
    getDocs(collection(firestore, 'users', uid, 'errorBank')),
    getDoc(doc(firestore, 'users', uid, 'meta', 'atomicHabits')),
    getDoc(doc(firestore, 'users', uid, 'meta', 'learningPath')),
  ]);

  const pkgMap = new Map<string, CloudPackageDoc>();
  pkgSnap.forEach((d) => {
    const parsed = parseRemotePackageDoc(d.id, d.data() as Record<string, unknown>);
    if (parsed) pkgMap.set(parsed.key, parsed);
  });

  const sessionMap = new Map<string, CloudSessionDoc>();
  sesSnap.forEach((d) => {
    const parsed = parseRemoteSessionDoc(d.id, d.data() as Record<string, unknown>);
    if (parsed) sessionMap.set(parsed.key, parsed);
  });

  const errorMap = new Map<string, CloudErrorBankDoc>();
  errSnap.forEach((d) => {
    const parsed = parseRemoteErrorDoc(d.id, d.data() as Record<string, unknown>);
    if (parsed) errorMap.set(parsed.key, parsed);
  });

  const atomic = atomicSnap.exists()
    ? parseRemoteAtomicDoc(atomicSnap.data() as Record<string, unknown>)
    : null;
  const learningPath = lpSnap.exists()
    ? parseRemoteLearningPathDoc(lpSnap.data() as Record<string, unknown>)
    : null;

  return { pkgMap, sessionMap, errorMap, atomic, learningPath };
}

export async function pushPlansToRemote(
  firestore: Firestore,
  uid: string,
  meta: LocalSyncMeta,
  plans: {
    packages: CloudPackageDoc[];
    sessions: CloudSessionDoc[];
    errorBank: CloudErrorBankDoc[];
    atomicDoc: CloudAtomicDoc | null;
    learningPathDoc: CloudLearningPathDoc | null;
  },
): Promise<void> {
  const writes: Promise<void>[] = [];
  for (const env of plans.packages) {
    writes.push(
      setDoc(
        doc(firestore, 'users', uid, 'packages', encodeCloudDocId(env.key)),
        serializePackageForCloud(env),
      ),
    );
  }
  for (const env of plans.sessions) {
    writes.push(
      setDoc(
        doc(firestore, 'users', uid, 'sessions', encodeCloudDocId(env.key)),
        serializeSessionForCloud(env, meta.deletedSessions[env.key]),
      ),
    );
  }
  for (const env of plans.errorBank) {
    writes.push(
      setDoc(
        doc(firestore, 'users', uid, 'errorBank', encodeCloudDocId(env.key)),
        serializeErrorForCloud(env),
      ),
    );
  }
  if (plans.atomicDoc) {
    writes.push(
      setDoc(
        doc(firestore, 'users', uid, 'meta', 'atomicHabits'),
        serializeAtomicForCloud(plans.atomicDoc),
      ),
    );
  }
  if (plans.learningPathDoc) {
    writes.push(
      setDoc(
        doc(firestore, 'users', uid, 'meta', 'learningPath'),
        serializeLearningPathForCloud(plans.learningPathDoc),
      ),
    );
  }
  if (writes.length > 0) await Promise.all(writes);
}

export async function runSmartMergeSync(firestore: Firestore, uid: string): Promise<number> {
  const remote = await fetchRemoteDataset(firestore, uid);
  const [rawPackages, rawSessions, rawErrors] = await Promise.all([
    db.packages.toArray(),
    db.sessions.toArray(),
    db.errorBank.toArray(),
  ]);
  const meta = loadLocalSyncMeta();
  const local = buildLocalCloudMaps(rawPackages, rawSessions, rawErrors, meta);

  const pkgPlan = mergeVersionedRecords(local.pkgMap, remote.pkgMap);
  const sessionPlan = mergeVersionedRecords(local.sessionMap, remote.sessionMap);
  const errorPlan = mergeVersionedRecords(local.errorMap, remote.errorMap);
  const atomicMerge = mergeAtomicHabits(loadAtomicHabits(), remote.atomic);
  const lpMerge = mergeLearningPath(loadLearningPath(), remote.learningPath);

  await applyRemotePlansToLocal({
    pkgPlan,
    sessionPlan,
    errorPlan,
    sessionsByCloudId: local.sessionsByCloudId,
    atomicDoc: atomicMerge.shouldUpdateLocal ? atomicMerge.merged : null,
    learningPathDoc: lpMerge.shouldUpdateLocal ? lpMerge.merged : null,
  });

  await pushPlansToRemote(firestore, uid, meta, {
    packages: pkgPlan.toPushRemote,
    sessions: sessionPlan.toPushRemote,
    errorBank: errorPlan.toPushRemote,
    atomicDoc: atomicMerge.shouldPushRemote ? atomicMerge.merged : null,
    learningPathDoc: lpMerge.shouldPushRemote ? lpMerge.merged : null,
  });

  const now = Date.now();
  recordSyncCompletedAt(now);
  return now;
}

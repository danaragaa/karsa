import { db } from '../db/database.ts';
import type {
  ErrorBankItem,
  QuestionPackage,
  QuizSessionRecord,
} from '../types/snbt';
import type { TopicProgressRecord } from '../types/study';
import type { TryoutWorkspaceRecord } from '../types/tryout';
import { getArchivedPackageIds, setArchivedPackageIds } from './package-organizer.ts';
import { getAllErrorNotes, mergeErrorNotes } from './error-notes-storage.ts';
import {
  validateBackupJson,
  validateBackupPayloadObject,
  type BackupSummary,
  type BackupValidationResult,
  type KarsaBackupData,
  type KarsaBackupPayload,
} from './backup-validator.ts';
import {
  markErrorsChangedInMeta,
  markPackageChangedInMeta,
  markSessionChangedInMeta,
} from './cloud-sync-meta.ts';
import { scheduleCloudPush } from './cloud-sync-trigger.ts';

export {
  validateBackupJson,
  validateBackupPayloadObject,
  type BackupSummary,
  type BackupValidationResult,
  type KarsaBackupData,
  type KarsaBackupPayload,
};

export interface TableAdapter<T> {
  toArray(): Promise<T[]>;
  clear(): Promise<void>;
  bulkPut(items: T[]): Promise<unknown>;
  add(item: T): Promise<unknown>;
}

export interface BackupDatabaseLike {
  packages: TableAdapter<QuestionPackage>;
  sessions: TableAdapter<QuizSessionRecord>;
  errorBank: TableAdapter<ErrorBankItem>;
  topicProgress: TableAdapter<TopicProgressRecord>;
  tryoutWorkspaces: TableAdapter<TryoutWorkspaceRecord>;
  activeDrafts: { clear(): Promise<void> };
  transaction(mode: 'rw', tables: unknown[], scope: () => Promise<void>): Promise<void>;
}

export async function exportKarsaBackup(
  database: BackupDatabaseLike = db as unknown as BackupDatabaseLike,
): Promise<KarsaBackupPayload> {
  const [packages, sessions, errorBank, topicProgress, tryoutWorkspaces] = await Promise.all([
    database.packages.toArray(),
    database.sessions.toArray(),
    database.errorBank.toArray(),
    database.topicProgress.toArray(),
    database.tryoutWorkspaces.toArray(),
  ]);

  return {
    app: 'karsa',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data: {
      packages,
      sessions,
      errorBank,
      topicProgress,
      tryoutWorkspaces,
    },
    localExtras: {
      archivedPackageIds: getArchivedPackageIds(),
      errorNotes: getAllErrorNotes(),
    },
  };
}

function sessionFingerprint(
  s: Pick<QuizSessionRecord, 'packageId' | 'completedAt' | 'mode'>,
): string {
  return `${s.packageId}::${s.completedAt}::${s.mode}`;
}

export async function restoreKarsaBackup(
  backup: KarsaBackupPayload,
  mode: 'merge' | 'replace',
  database: BackupDatabaseLike = db as unknown as BackupDatabaseLike,
): Promise<{ addedSessions: number }> {
  const preflight = validateBackupPayloadObject(backup);
  if (!preflight.ok) {
    throw new Error(`Validasi file cadangan gagal sebelum pemulihan: ${preflight.error}`);
  }
  const safeBackup = preflight.payload;

  if (mode === 'replace' && safeBackup.data.packages.length === 0) {
    throw new Error(
      'Gagal mengganti semua data karena file cadangan tidak berisi paket soal. Pilih Gabungkan Data.',
    );
  }

  let addedSessions = 0;
  const addedSessionRecords: QuizSessionRecord[] = [];
  const tables = [
    database.packages,
    database.sessions,
    database.errorBank,
    database.topicProgress,
    database.tryoutWorkspaces,
    database.activeDrafts,
  ];

  await database.transaction('rw', tables, async () => {
    if (mode === 'replace') {
      await Promise.all([
        database.packages.clear(),
        database.sessions.clear(),
        database.errorBank.clear(),
        database.topicProgress.clear(),
        database.tryoutWorkspaces.clear(),
        database.activeDrafts.clear(),
      ]);
    }

    if (safeBackup.data.packages.length > 0) {
      await database.packages.bulkPut(safeBackup.data.packages);
    }
    if (safeBackup.data.errorBank.length > 0) {
      await database.errorBank.bulkPut(safeBackup.data.errorBank);
    }
    if (safeBackup.data.topicProgress.length > 0) {
      await database.topicProgress.bulkPut(safeBackup.data.topicProgress);
    }
    if (safeBackup.data.tryoutWorkspaces.length > 0) {
      await database.tryoutWorkspaces.bulkPut(safeBackup.data.tryoutWorkspaces);
    }

    const existingSessions = mode === 'merge' ? await database.sessions.toArray() : [];
    const seen = new Set(existingSessions.map(sessionFingerprint));

    for (const incoming of safeBackup.data.sessions) {
      const fp = sessionFingerprint(incoming);
      if (mode === 'merge' && seen.has(fp)) continue;
      seen.add(fp);
      const { id: _discardedId, ...sessionWithoutId } = incoming;
      void _discardedId;
      await database.sessions.add(sessionWithoutId);
      addedSessionRecords.push(incoming);
      addedSessions += 1;
    }
  });

  if (database === (db as unknown as BackupDatabaseLike)) {
    for (const pkg of safeBackup.data.packages) {
      markPackageChangedInMeta(pkg.id);
    }
    for (const session of addedSessionRecords) {
      markSessionChangedInMeta(session);
    }
    markErrorsChangedInMeta(safeBackup.data.errorBank.map((item) => item.questionId));
    scheduleCloudPush();
  }

  if (safeBackup.localExtras) {
    const archives = mode === 'replace'
      ? safeBackup.localExtras.archivedPackageIds
      : [...new Set([...getArchivedPackageIds(), ...safeBackup.localExtras.archivedPackageIds])];
    setArchivedPackageIds(archives);
    mergeErrorNotes(safeBackup.localExtras.errorNotes, mode === 'replace');
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('karsa:backup-restored'));
  }

  return { addedSessions };
}

import Dexie, { type EntityTable } from 'dexie';
import samplePaketJson from '../data/sample-paket.json' with { type: 'json' };
import type {
  ErrorBankItem,
  QuestionPackage,
  QuizSessionRecord,
} from '../types/snbt';
import type { AppSettingRecord, TopicProgressRecord } from '../types/study';
import type {
  SimulationDraftRecord,
  TryoutWorkspaceRecord,
} from '../types/tryout';

class KarsaDatabase extends Dexie {
  packages!: EntityTable<QuestionPackage, 'id'>;
  sessions!: EntityTable<QuizSessionRecord, 'id'>;
  errorBank!: EntityTable<ErrorBankItem, 'questionId'>;
  topicProgress!: EntityTable<TopicProgressRecord, 'topicId'>;
  settings!: EntityTable<AppSettingRecord, 'key'>;
  activeDrafts!: EntityTable<SimulationDraftRecord, 'id'>;
  tryoutWorkspaces!: EntityTable<TryoutWorkspaceRecord, 'id'>;

  constructor() {
    super('karsa-snbt-db');
    this.version(1).stores({
      packages: 'id, createdAt',
      sessions: '++id, packageId, mode, subtest, completedAt',
      errorBank: 'questionId, packageId, subtest, mastered',
    });
    this.version(2).stores({
      packages: 'id, createdAt',
      sessions: '++id, packageId, mode, subtest, completedAt',
      errorBank: 'questionId, packageId, subtest, mastered',
      topicProgress: 'topicId, status, updatedAt',
      settings: 'key',
    });
    this.version(3).stores({
      packages: 'id, createdAt',
      sessions: '++id, packageId, mode, subtest, completedAt',
      errorBank: 'questionId, packageId, subtest, mastered',
      topicProgress: 'topicId, status, updatedAt',
      settings: 'key',
      activeDrafts: 'id, packageId, updatedAt',
      tryoutWorkspaces: 'id, updatedAt',
    });
  }
}

export const db = new KarsaDatabase();

// Singleton guard prevents duplicate seeding under React 19 StrictMode double-effects.
let seedPromise: Promise<void> | null = null;

export function initAndSeedDb(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const count = await db.packages.count();
      if (count === 0) {
        await db.packages.put(samplePaketJson as QuestionPackage);
      }
    })().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

import {
  markErrorsDeletedInMeta,
  markPackageChangedInMeta,
  markPackageDeletedInMeta,
} from '../utils/cloud-sync-meta';
import { scheduleCloudPush } from '../utils/cloud-sync-trigger';

export async function upsertPackageSafely(pkg: QuestionPackage): Promise<void> {
  const validQuestionIds = new Set(
    pkg.subtests.flatMap((section) => section.questions.map((q) => q.id)),
  );

  await db.transaction('rw', db.packages, db.errorBank, async () => {
    await db.packages.put(pkg);
    const existingErrors = await db.errorBank
      .where('packageId')
      .equals(pkg.id)
      .toArray();
    const orphanIds = existingErrors
      .filter((item) => !validQuestionIds.has(item.questionId))
      .map((item) => item.questionId);
    if (orphanIds.length > 0) {
      await db.errorBank.bulkDelete(orphanIds);
      markErrorsDeletedInMeta(orphanIds);
    }
    markPackageChangedInMeta(pkg.id);
  });
  scheduleCloudPush();
}

export async function deletePackageSafely(packageId: string): Promise<boolean> {
  return db.transaction(
    'rw',
    db.packages,
    db.errorBank,
    db.activeDrafts,
    async () => {
      const count = await db.packages.count();
      if (count <= 1) return false;
      const deletedErrorIds = (
        await db.errorBank.where('packageId').equals(packageId).toArray()
      ).map((item) => item.questionId);
      await db.packages.delete(packageId);
      await db.errorBank.where('packageId').equals(packageId).delete();
      await db.activeDrafts.where('packageId').equals(packageId).delete();
      markPackageDeletedInMeta(packageId);
      markErrorsDeletedInMeta(deletedErrorIds);
      scheduleCloudPush();
      return true;
    },
  );
}

export async function saveTopicProgress(
  topicId: string,
  patch: Partial<Pick<TopicProgressRecord, 'status' | 'personalNotes'>>,
): Promise<TopicProgressRecord> {
  return db.transaction('rw', db.topicProgress, async () => {
    const existing = await db.topicProgress.get(topicId);
    const next: TopicProgressRecord = {
      topicId,
      status: patch.status ?? existing?.status ?? 'belum',
      personalNotes: patch.personalNotes ?? existing?.personalNotes ?? '',
      updatedAt: new Date().toISOString(),
    };
    await db.topicProgress.put(next);
    return next;
  });
}

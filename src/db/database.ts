import Dexie, { type EntityTable } from 'dexie';
import samplePaketJson from '../data/sample-paket.json';
import type {
  ErrorBankItem,
  QuestionPackage,
  QuizSessionRecord,
} from '../types/snbt';

class KarsaDatabase extends Dexie {
  packages!: EntityTable<QuestionPackage, 'id'>;
  sessions!: EntityTable<QuizSessionRecord, 'id'>;
  errorBank!: EntityTable<ErrorBankItem, 'questionId'>;

  constructor() {
    super('karsa-snbt-db');
    this.version(1).stores({
      packages: 'id, createdAt',
      sessions: '++id, packageId, mode, subtest, completedAt',
      errorBank: 'questionId, packageId, subtest, mastered',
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
    }
  });
}

export async function deletePackageSafely(packageId: string): Promise<boolean> {
  return db.transaction('rw', db.packages, db.errorBank, async () => {
    const count = await db.packages.count();
    if (count <= 1) return false;
    await db.packages.delete(packageId);
    await db.errorBank.where('packageId').equals(packageId).delete();
    return true;
  });
}

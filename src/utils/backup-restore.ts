import { db } from '../db/database.ts';
import type {
  ErrorBankItem,
  QuestionPackage,
  QuizSessionRecord,
} from '../types/snbt';
import type { TopicProgressRecord } from '../types/study';
import type { TryoutWorkspaceRecord } from '../types/tryout';
import { parseAndValidatePackageJson } from './package-validator.ts';

export interface KarsaBackupData {
  packages: QuestionPackage[];
  sessions: QuizSessionRecord[];
  errorBank: ErrorBankItem[];
  topicProgress: TopicProgressRecord[];
  tryoutWorkspaces: TryoutWorkspaceRecord[];
}

export interface KarsaBackupPayload {
  app: 'karsa';
  schemaVersion: 1;
  exportedAt: string;
  data: KarsaBackupData;
}

export interface BackupSummary {
  packageCount: number;
  sessionCount: number;
  errorBankCount: number;
  topicProgressCount: number;
  workspaceCount: number;
}

export type BackupValidationResult =
  | { ok: true; payload: KarsaBackupPayload; summary: BackupSummary }
  | { ok: false; error: string };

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
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function validateBackupJson(rawText: string): BackupValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'File bukan JSON yang valid.' };
  }

  if (!isRecord(parsed) || parsed.app !== 'karsa' || parsed.schemaVersion !== 1) {
    return {
      ok: false,
      error: 'File ini bukan backup Karsa v1 yang dikenali.',
    };
  }

  if (typeof parsed.exportedAt !== 'string' || !parsed.exportedAt.trim()) {
    return { ok: false, error: 'Tanggal ekspor backup tidak valid.' };
  }

  const rawData = parsed.data;
  if (!isRecord(rawData)) {
    return { ok: false, error: 'Struktur objek data backup tidak ditemukan.' };
  }

  const { packages, sessions, errorBank, topicProgress, tryoutWorkspaces } = rawData;
  if (
    !Array.isArray(packages) ||
    !Array.isArray(sessions) ||
    !Array.isArray(errorBank) ||
    !Array.isArray(topicProgress) ||
    !Array.isArray(tryoutWorkspaces)
  ) {
    return {
      ok: false,
      error: 'Backup tidak lengkap: salah satu daftar data utama hilang atau rusak.',
    };
  }

  const validatedPackages: QuestionPackage[] = [];
  for (let i = 0; i < packages.length; i += 1) {
    const check = parseAndValidatePackageJson(JSON.stringify(packages[i]));
    if (!check.ok) {
      const first = check.errors[0];
      return {
        ok: false,
        error: `Paket #${i + 1} rusak (${first?.path ?? 'root'}): ${first?.message ?? 'format tidak valid'}`,
      };
    }
    validatedPackages.push(check.pkg);
  }

  const validSessions = sessions.filter(
    (s): s is QuizSessionRecord =>
      isRecord(s) &&
      typeof s.packageId === 'string' &&
      typeof s.completedAt === 'string' &&
      Array.isArray(s.attempts),
  );
  const validErrorBank = errorBank.filter(
    (e): e is ErrorBankItem =>
      isRecord(e) && typeof e.questionId === 'string' && typeof e.packageId === 'string',
  );
  const validTopicProgress = topicProgress.filter(
    (t): t is TopicProgressRecord => isRecord(t) && typeof t.topicId === 'string',
  );
  const validWorkspaces = tryoutWorkspaces.filter(
    (w): w is TryoutWorkspaceRecord =>
      isRecord(w) && typeof w.id === 'string' && Array.isArray(w.slots),
  );

  // Reconstruct clean payload so injected fields like `settings` are always ignored.
  const payload: KarsaBackupPayload = {
    app: 'karsa',
    schemaVersion: 1,
    exportedAt: parsed.exportedAt,
    data: {
      packages: validatedPackages,
      sessions: validSessions,
      errorBank: validErrorBank,
      topicProgress: validTopicProgress,
      tryoutWorkspaces: validWorkspaces,
    },
  };

  return {
    ok: true,
    payload,
    summary: {
      packageCount: validatedPackages.length,
      sessionCount: validSessions.length,
      errorBankCount: validErrorBank.length,
      topicProgressCount: validTopicProgress.length,
      workspaceCount: validWorkspaces.length,
    },
  };
}

function sessionFingerprint(s: Pick<QuizSessionRecord, 'packageId' | 'completedAt' | 'mode'>): string {
  return `${s.packageId}::${s.completedAt}::${s.mode}`;
}

export async function restoreKarsaBackup(
  backup: KarsaBackupPayload,
  mode: 'merge' | 'replace',
  database: BackupDatabaseLike = db as unknown as BackupDatabaseLike,
): Promise<{ addedSessions: number }> {
  if (mode === 'replace' && backup.data.packages.length === 0) {
    throw new Error(
      'Mode Timpa ditolak karena backup tidak berisi paket soal (minimal 1 paket wajib ada). Gunakan mode Gabung Aman.',
    );
  }

  let addedSessions = 0;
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

    if (backup.data.packages.length > 0) await database.packages.bulkPut(backup.data.packages);
    if (backup.data.errorBank.length > 0) await database.errorBank.bulkPut(backup.data.errorBank);
    if (backup.data.topicProgress.length > 0) {
      await database.topicProgress.bulkPut(backup.data.topicProgress);
    }
    if (backup.data.tryoutWorkspaces.length > 0) {
      await database.tryoutWorkspaces.bulkPut(backup.data.tryoutWorkspaces);
    }

    const existingSessions = mode === 'merge' ? await database.sessions.toArray() : [];
    const seen = new Set(existingSessions.map(sessionFingerprint));

    for (const incoming of backup.data.sessions) {
      const fp = sessionFingerprint(incoming);
      if (mode === 'merge' && seen.has(fp)) continue;
      seen.add(fp);
      const { id: _discardedId, ...sessionWithoutId } = incoming;
      void _discardedId;
      await database.sessions.add(sessionWithoutId);
      addedSessions += 1;
    }
  });

  return { addedSessions };
}

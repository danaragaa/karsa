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

const VALID_SESSION_MODES = new Set(['practice', 'simulation', 'error_bank']);
const VALID_TOPIC_STATUSES = new Set(['belum', 'paham', 'lulus']);
const VALID_PRESETS = new Set(['full_195', 'half_97']);
const VALID_DIFFICULTIES = new Set(['utbk', 'hots']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isNonNegNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidSession(item: unknown): item is QuizSessionRecord {
  if (!isRecord(item)) return false;
  if (
    !isNonEmptyString(item.packageId) ||
    typeof item.packageTitle !== 'string' ||
    !VALID_SESSION_MODES.has(String(item.mode)) ||
    !isNonEmptyString(item.subtest) ||
    !isNonEmptyString(item.startedAt) ||
    !isNonEmptyString(item.completedAt) ||
    !isNonNegNumber(item.totalQuestions) ||
    !isNonNegNumber(item.correctCount) ||
    !Array.isArray(item.attempts)
  ) {
    return false;
  }
  return item.attempts.every(
    (a) =>
      isRecord(a) &&
      isNonEmptyString(a.questionId) &&
      isNonEmptyString(a.subtest) &&
      typeof a.isCorrect === 'boolean' &&
      isNonNegNumber(a.timeSpentSeconds),
  );
}

function isValidErrorBankItem(item: unknown): item is ErrorBankItem {
  if (!isRecord(item)) return false;
  return (
    isNonEmptyString(item.questionId) &&
    isNonEmptyString(item.packageId) &&
    isNonEmptyString(item.subtest) &&
    isNonNegNumber(item.wrongCount) &&
    isNonNegNumber(item.consecutiveCorrect) &&
    typeof item.lastWrongAt === 'string' &&
    typeof item.mastered === 'boolean'
  );
}

function normalizeTopicProgress(item: unknown): TopicProgressRecord | null {
  if (!isRecord(item)) return null;
  if (
    !isNonEmptyString(item.topicId) ||
    !VALID_TOPIC_STATUSES.has(String(item.status)) ||
    typeof item.updatedAt !== 'string'
  ) {
    return null;
  }
  if (item.personalNotes !== undefined && typeof item.personalNotes !== 'string') {
    return null;
  }
  return {
    topicId: item.topicId,
    status: item.status as TopicProgressRecord['status'],
    personalNotes: item.personalNotes ?? '',
    updatedAt: item.updatedAt,
  };
}

function isValidWorkspace(item: unknown): item is TryoutWorkspaceRecord {
  if (!isRecord(item)) return false;
  return (
    isNonEmptyString(item.id) &&
    typeof item.title === 'string' &&
    VALID_PRESETS.has(String(item.preset)) &&
    VALID_DIFFICULTIES.has(String(item.difficulty)) &&
    Array.isArray(item.slots) &&
    typeof item.updatedAt === 'string'
  );
}

export function validateBackupPayloadObject(parsed: unknown): BackupValidationResult {
  if (!isRecord(parsed) || parsed.app !== 'karsa' || parsed.schemaVersion !== 1) {
    return { ok: false, error: 'File ini bukan backup Karsa v1 yang dikenali.' };
  }
  if (!isNonEmptyString(parsed.exportedAt)) {
    return { ok: false, error: 'Tanggal ekspor backup tidak valid.' };
  }
  const rawData = parsed.data;
  if (!isRecord(rawData)) {
    return { ok: false, error: 'Struktur objek data backup tidak ditemukan.' };
  }

  const { packages, sessions, errorBank } = rawData;
  const topicProgress = rawData.topicProgress ?? [];
  const tryoutWorkspaces = rawData.tryoutWorkspaces ?? [];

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

  const validSessions: QuizSessionRecord[] = [];
  for (let i = 0; i < sessions.length; i += 1) {
    if (!isValidSession(sessions[i])) {
      return { ok: false, error: `Riwayat sesi #${i + 1} rusak atau tidak lengkap.` };
    }
    validSessions.push(sessions[i]);
  }

  const validErrorBank: ErrorBankItem[] = [];
  for (let i = 0; i < errorBank.length; i += 1) {
    if (!isValidErrorBankItem(errorBank[i])) {
      return { ok: false, error: `Entri Error Bank #${i + 1} rusak atau tidak lengkap.` };
    }
    validErrorBank.push(errorBank[i]);
  }

  const validTopicProgress: TopicProgressRecord[] = [];
  for (let i = 0; i < topicProgress.length; i += 1) {
    const normalized = normalizeTopicProgress(topicProgress[i]);
    if (!normalized) {
      return { ok: false, error: `Progres materi #${i + 1} rusak atau tidak valid.` };
    }
    validTopicProgress.push(normalized);
  }

  const validWorkspaces: TryoutWorkspaceRecord[] = [];
  for (let i = 0; i < tryoutWorkspaces.length; i += 1) {
    if (!isValidWorkspace(tryoutWorkspaces[i])) {
      return { ok: false, error: `Workspace Try Out #${i + 1} rusak atau tidak valid.` };
    }
    validWorkspaces.push(tryoutWorkspaces[i]);
  }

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

export function validateBackupJson(rawText: string): BackupValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'File bukan JSON yang valid.' };
  }
  return validateBackupPayloadObject(parsed);
}

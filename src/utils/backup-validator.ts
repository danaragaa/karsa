import type {
  ErrorBankItem,
  QuestionPackage,
  QuizSessionRecord,
} from '../types/snbt';
import type { TopicProgressRecord } from '../types/study';
import type { TryoutWorkspaceRecord } from '../types/tryout';
import {
  isNonEmptyString,
  isRecord,
  isValidErrorBankItem,
  isValidSession,
  isValidWorkspace,
  normalizeTopicProgress,
} from './backup-item-validators.ts';
import { parseAndValidatePackageJson } from './package-validator.ts';
import {
  normalizeErrorBankItem,
  normalizeSessionRecord,
  normalizeTryoutWorkspace,
} from './subtest-code.ts';
import { normalizeErrorNotes, type ErrorNoteMap } from './error-notes-storage.ts';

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
  localExtras?: {
    archivedPackageIds: string[];
    errorNotes: ErrorNoteMap;
  };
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

export function validateBackupPayloadObject(parsed: unknown): BackupValidationResult {
  if (!isRecord(parsed) || parsed.app !== 'karsa' || parsed.schemaVersion !== 1) {
    return { ok: false, error: 'File ini bukan file cadangan Karsa yang dikenali.' };
  }
  if (!isNonEmptyString(parsed.exportedAt)) {
    return { ok: false, error: 'Tanggal file cadangan tidak valid.' };
  }
  const rawData = parsed.data;
  if (!isRecord(rawData)) {
    return { ok: false, error: 'Isi data cadangan tidak ditemukan.' };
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
      error: 'File cadangan tidak lengkap: salah satu daftar data utama hilang atau rusak.',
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
    validSessions.push(normalizeSessionRecord(sessions[i]));
  }

  const validErrorBank: ErrorBankItem[] = [];
  for (let i = 0; i < errorBank.length; i += 1) {
    if (!isValidErrorBankItem(errorBank[i])) {
      return { ok: false, error: `Data ulasan soal #${i + 1} rusak atau tidak lengkap.` };
    }
    validErrorBank.push(normalizeErrorBankItem(errorBank[i]));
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
      return { ok: false, error: `Susunan Try Out #${i + 1} rusak atau tidak valid.` };
    }
    validWorkspaces.push(normalizeTryoutWorkspace(tryoutWorkspaces[i]));
  }

  const rawExtras = isRecord(parsed.localExtras) ? parsed.localExtras : null;
  const localExtras = rawExtras ? {
    archivedPackageIds: Array.isArray(rawExtras.archivedPackageIds)
      ? [...new Set(rawExtras.archivedPackageIds.filter(
        (id): id is string => typeof id === 'string' && id.trim().length > 0 && id.length <= 256,
      ))]
      : [],
    errorNotes: normalizeErrorNotes(rawExtras.errorNotes),
  } : undefined;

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
    ...(localExtras ? { localExtras } : {}),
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
    return { ok: false, error: 'File yang dipilih bukan file cadangan (.json) yang valid.' };
  }
  return validateBackupPayloadObject(parsed);
}

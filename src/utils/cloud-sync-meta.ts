import type { ErrorBankItem, QuestionPackage, QuizSessionRecord } from '../types/snbt';
import { makeCloudSessionId } from './cloud-merge.ts';

const SYNC_META_KEY = 'karsa.cloudSync.meta.v1';
const MAX_TOMBSTONES_PER_BUCKET = 250;

export interface DeletedSessionTombstone {
  packageId: string;
  completedAt: string;
  mode: QuizSessionRecord['mode'];
  deletedAt: number;
}

export interface LocalSyncMeta {
  packages: Record<string, number>;
  deletedPackages: Record<string, number>;
  sessions: Record<string, number>;
  deletedSessions: Record<string, DeletedSessionTombstone>;
  errorBank: Record<string, number>;
  deletedErrorBank: Record<string, number>;
  lastSyncedAt: number | null;
  lastBoundUid?: string;
}

export const ACCOUNT_MISMATCH_MESSAGE =
  'Perangkat ini masih menyimpan data lokal milik akun sebelumnya. Bersihkan data lokal atau kembali ke akun lama agar progres tidak tercampur.';

export function checkAccountBinding(
  lastBoundUid: string | undefined,
  nextUid: string,
): 'allow' | 'mismatch' {
  const prev = typeof lastBoundUid === 'string' ? lastBoundUid.trim() : '';
  if (!prev || prev === nextUid) return 'allow';
  return 'mismatch';
}

function emptyMeta(): LocalSyncMeta {
  return {
    packages: {},
    deletedPackages: {},
    sessions: {},
    deletedSessions: {},
    errorBank: {},
    deletedErrorBank: {},
    lastSyncedAt: null,
  };
}

function normalizeNumMap(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) out[k] = Math.trunc(v);
  }
  return out;
}

function normalizeDeletedSessions(raw: unknown): Record<string, DeletedSessionTombstone> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, DeletedSessionTombstone> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
    const obj = v as Record<string, unknown>;
    if (
      typeof obj.packageId === 'string' &&
      typeof obj.completedAt === 'string' &&
      (obj.mode === 'practice' || obj.mode === 'simulation' || obj.mode === 'error_bank') &&
      typeof obj.deletedAt === 'number' &&
      Number.isFinite(obj.deletedAt)
    ) {
      out[k] = {
        packageId: obj.packageId,
        completedAt: obj.completedAt,
        mode: obj.mode,
        deletedAt: Math.trunc(obj.deletedAt),
      };
    }
  }
  return out;
}

export function loadLocalSyncMeta(): LocalSyncMeta {
  try {
    const raw = localStorage.getItem(SYNC_META_KEY);
    if (!raw) return emptyMeta();
    const obj = JSON.parse(raw) as Record<string, unknown>;
    return {
      packages: normalizeNumMap(obj.packages),
      deletedPackages: normalizeNumMap(obj.deletedPackages),
      sessions: normalizeNumMap(obj.sessions),
      deletedSessions: normalizeDeletedSessions(obj.deletedSessions),
      errorBank: normalizeNumMap(obj.errorBank),
      deletedErrorBank: normalizeNumMap(obj.deletedErrorBank),
      lastSyncedAt:
        typeof obj.lastSyncedAt === 'number' && Number.isFinite(obj.lastSyncedAt)
          ? Math.trunc(obj.lastSyncedAt)
          : null,
      ...(typeof obj.lastBoundUid === 'string' && obj.lastBoundUid.trim()
        ? { lastBoundUid: obj.lastBoundUid.trim() }
        : {}),
    };
  } catch {
    return emptyMeta();
  }
}

function trimTombstones(map: Record<string, number>): Record<string, number> {
  const entries = Object.entries(map);
  if (entries.length <= MAX_TOMBSTONES_PER_BUCKET) return map;
  entries.sort((a, b) => a[1] - b[1]);
  return Object.fromEntries(entries.slice(-MAX_TOMBSTONES_PER_BUCKET));
}

export function saveLocalSyncMeta(meta: LocalSyncMeta): void {
  try {
    localStorage.setItem(
      SYNC_META_KEY,
      JSON.stringify({
        ...meta,
        deletedPackages: trimTombstones(meta.deletedPackages),
        deletedErrorBank: trimTombstones(meta.deletedErrorBank),
      }),
    );
  } catch {
    // Ignore storage limits cleanly.
  }
}

export function updateLocalSyncMeta(mutator: (meta: LocalSyncMeta) => void): LocalSyncMeta {
  const meta = loadLocalSyncMeta();
  mutator(meta);
  saveLocalSyncMeta(meta);
  return meta;
}

export function getPackageEffectiveTime(pkg: QuestionPackage, meta: LocalSyncMeta): number {
  const recorded = meta.packages[pkg.id];
  if (typeof recorded === 'number' && recorded > 0) return recorded;
  const parsed = Date.parse(pkg.createdAt);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function getSessionEffectiveTime(session: QuizSessionRecord, meta: LocalSyncMeta): number {
  const cloudId = makeCloudSessionId(session);
  const recorded = meta.sessions[cloudId];
  if (typeof recorded === 'number' && recorded > 0) return recorded;
  const parsed = Date.parse(session.completedAt || session.startedAt);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function getErrorEffectiveTime(item: ErrorBankItem, meta: LocalSyncMeta): number {
  const recorded = meta.errorBank[item.questionId];
  const wrongTs = Date.parse(item.lastWrongAt);
  const base = Math.max(
    item.lastReviewedAt ?? 0,
    Number.isFinite(wrongTs) && wrongTs > 0 ? wrongTs : 0,
  );
  return Math.max(recorded ?? 0, base);
}

export function markPackageChangedInMeta(packageId: string, updatedAt = Date.now()): void {
  updateLocalSyncMeta((meta) => {
    meta.packages[packageId] = updatedAt;
    delete meta.deletedPackages[packageId];
  });
}

export function markPackageDeletedInMeta(packageId: string, deletedAt = Date.now()): void {
  updateLocalSyncMeta((meta) => {
    delete meta.packages[packageId];
    meta.deletedPackages[packageId] = deletedAt;
  });
}

export function markSessionChangedInMeta(session: QuizSessionRecord, updatedAt = Date.now()): void {
  const cloudId = makeCloudSessionId(session);
  updateLocalSyncMeta((meta) => {
    meta.sessions[cloudId] = updatedAt;
    delete meta.deletedSessions[cloudId];
  });
}

export function markSessionDeletedInMeta(
  session: Pick<QuizSessionRecord, 'packageId' | 'completedAt' | 'mode'>,
  deletedAt = Date.now(),
): void {
  const cloudId = makeCloudSessionId(session);
  updateLocalSyncMeta((meta) => {
    delete meta.sessions[cloudId];
    meta.deletedSessions[cloudId] = {
      packageId: session.packageId,
      completedAt: session.completedAt,
      mode: session.mode,
      deletedAt,
    };
  });
}

export function markErrorsChangedInMeta(questionIds: readonly string[], updatedAt = Date.now()): void {
  if (questionIds.length === 0) return;
  updateLocalSyncMeta((meta) => {
    for (const qId of questionIds) {
      meta.errorBank[qId] = updatedAt;
      delete meta.deletedErrorBank[qId];
    }
  });
}

export function markErrorsDeletedInMeta(questionIds: readonly string[], deletedAt = Date.now()): void {
  if (questionIds.length === 0) return;
  updateLocalSyncMeta((meta) => {
    for (const qId of questionIds) {
      delete meta.errorBank[qId];
      meta.deletedErrorBank[qId] = deletedAt;
    }
  });
}

export function recordSyncCompletedAt(ts = Date.now()): void {
  updateLocalSyncMeta((meta) => {
    meta.lastSyncedAt = ts;
  });
}

export function recordBoundUid(uid: string): void {
  const clean = uid.trim();
  if (!clean) return;
  updateLocalSyncMeta((meta) => {
    meta.lastBoundUid = clean;
  });
}

import type { ErrorBankItem, QuestionPackage, QuizSessionRecord } from '../types/snbt';
import { normalizeAtomicHabitsState } from './atomic-habits-store.ts';
import { normalizeLearningPathState } from './learning-path-store.ts';
import {
  makeCloudSessionId,
  sanitizeForFirestore,
  type CloudAtomicDoc,
  type CloudErrorBankDoc,
  type CloudLearningPathDoc,
  type CloudPackageDoc,
  type CloudSessionDoc,
} from './cloud-merge.ts';
import {
  getErrorEffectiveTime,
  getPackageEffectiveTime,
  getSessionEffectiveTime,
  type LocalSyncMeta,
} from './cloud-sync-meta.ts';
import {
  normalizeErrorBankItem,
  normalizePackageSubtests,
  normalizeSessionRecord,
} from './subtest-code.ts';

function readEpoch(val: unknown): number {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0 ? Math.trunc(val) : 0;
}

export function buildLocalCloudMaps(
  rawPackages: QuestionPackage[],
  rawSessions: QuizSessionRecord[],
  rawErrors: ErrorBankItem[],
  meta: LocalSyncMeta,
) {
  const pkgMap = new Map<string, CloudPackageDoc>();
  for (const raw of rawPackages) {
    const pkg = normalizePackageSubtests(raw);
    pkgMap.set(pkg.id, { key: pkg.id, data: pkg, updatedAt: getPackageEffectiveTime(pkg, meta) });
  }
  for (const [id, deletedAt] of Object.entries(meta.deletedPackages)) {
    const existing = pkgMap.get(id);
    if (!existing || deletedAt >= existing.updatedAt) {
      pkgMap.set(id, { key: id, data: null, updatedAt: deletedAt, deletedAt });
    }
  }

  const sessionMap = new Map<string, CloudSessionDoc>();
  const sessionsByCloudId = new Map<string, QuizSessionRecord>();
  for (const raw of rawSessions) {
    const norm = normalizeSessionRecord(raw);
    const cloudId = makeCloudSessionId(norm);
    sessionsByCloudId.set(cloudId, norm);
    const { id: _localId, ...rest } = norm;
    void _localId;
    sessionMap.set(cloudId, { key: cloudId, data: rest, updatedAt: getSessionEffectiveTime(norm, meta) });
  }
  for (const [cloudId, tomb] of Object.entries(meta.deletedSessions)) {
    const existing = sessionMap.get(cloudId);
    if (!existing || tomb.deletedAt >= existing.updatedAt) {
      sessionMap.set(cloudId, {
        key: cloudId,
        data: null,
        updatedAt: tomb.deletedAt,
        deletedAt: tomb.deletedAt,
      });
    }
  }

  const errorMap = new Map<string, CloudErrorBankDoc>();
  for (const raw of rawErrors) {
    const item = normalizeErrorBankItem(raw);
    errorMap.set(item.questionId, {
      key: item.questionId,
      data: item,
      updatedAt: getErrorEffectiveTime(item, meta),
    });
  }
  for (const [qId, deletedAt] of Object.entries(meta.deletedErrorBank)) {
    const existing = errorMap.get(qId);
    if (!existing || deletedAt >= existing.updatedAt) {
      errorMap.set(qId, { key: qId, data: null, updatedAt: deletedAt, deletedAt });
    }
  }

  return { pkgMap, sessionMap, errorMap, sessionsByCloudId };
}

export function parseRemotePackageDoc(docId: string, raw: Record<string, unknown>): CloudPackageDoc | null {
  const deletedAt = readEpoch(raw.deletedAt);
  const updatedAt = readEpoch(raw.updatedAt) || deletedAt;
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id : docId;
  if (deletedAt > 0) return { key: id, data: null, updatedAt, deletedAt };
  if (!Array.isArray(raw.subtests)) return null;
  const pkg = normalizePackageSubtests({
    id,
    title: typeof raw.title === 'string' ? raw.title : 'Paket Soal',
    description: typeof raw.description === 'string' ? raw.description : undefined,
    version: typeof raw.version === 'string' ? raw.version : '1.0.0',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    passages: Array.isArray(raw.passages) ? raw.passages : [],
    subtests: raw.subtests,
  });
  return { key: pkg.id, data: pkg, updatedAt };
}

export function parseRemoteSessionDoc(docId: string, raw: Record<string, unknown>): CloudSessionDoc | null {
  const deletedAt = readEpoch(raw.deletedAt);
  const updatedAt = readEpoch(raw.updatedAt) || deletedAt;
  const key = typeof raw.cloudId === 'string' && raw.cloudId.trim() ? raw.cloudId : docId;
  if (deletedAt > 0) return { key, data: null, updatedAt, deletedAt };
  if (typeof raw.packageId !== 'string' || typeof raw.completedAt !== 'string') return null;
  const norm = normalizeSessionRecord({
    packageId: raw.packageId,
    packageTitle: typeof raw.packageTitle === 'string' ? raw.packageTitle : 'Sesi Latihan',
    mode: raw.mode === 'simulation' || raw.mode === 'error_bank' ? raw.mode : 'practice',
    subtest: (typeof raw.subtest === 'string' ? raw.subtest : 'ALL') as QuizSessionRecord['subtest'],
    startedAt: typeof raw.startedAt === 'string' ? raw.startedAt : raw.completedAt,
    completedAt: raw.completedAt,
    totalQuestions: typeof raw.totalQuestions === 'number' ? raw.totalQuestions : 0,
    correctCount: typeof raw.correctCount === 'number' ? raw.correctCount : 0,
    attempts: Array.isArray(raw.attempts) ? raw.attempts : [],
  });
  const { id: _unused, ...rest } = norm;
  void _unused;
  return { key: makeCloudSessionId(norm), data: rest, updatedAt };
}

export function parseRemoteErrorDoc(docId: string, raw: Record<string, unknown>): CloudErrorBankDoc | null {
  const deletedAt = readEpoch(raw.deletedAt);
  const updatedAt = readEpoch(raw.updatedAt) || deletedAt;
  const questionId = typeof raw.questionId === 'string' && raw.questionId.trim() ? raw.questionId : docId;
  if (deletedAt > 0) return { key: questionId, data: null, updatedAt, deletedAt };
  if (typeof raw.packageId !== 'string') return null;
  const item = normalizeErrorBankItem(raw as unknown as ErrorBankItem);
  return { key: item.questionId, data: item, updatedAt };
}

export function parseRemoteAtomicDoc(raw: Record<string, unknown> | undefined): Partial<CloudAtomicDoc> | null {
  if (!raw) return null;
  const norm = normalizeAtomicHabitsState(raw);
  return { ...norm, updatedAt: readEpoch(raw.updatedAt) };
}

export function serializePackageForCloud(env: CloudPackageDoc): Record<string, unknown> {
  if (env.deletedAt) {
    return sanitizeForFirestore({ id: env.key, updatedAt: env.updatedAt, deletedAt: env.deletedAt });
  }
  return sanitizeForFirestore({
    ...(env.data ? normalizePackageSubtests(env.data) : { id: env.key }),
    updatedAt: env.updatedAt,
  });
}

export function serializeSessionForCloud(
  env: CloudSessionDoc,
  tombMeta?: { packageId: string; completedAt: string; mode: QuizSessionRecord['mode'] },
): Record<string, unknown> {
  if (env.deletedAt) {
    return sanitizeForFirestore({
      cloudId: env.key,
      ...(tombMeta ?? {}),
      updatedAt: env.updatedAt,
      deletedAt: env.deletedAt,
    });
  }
  const normalized = env.data ? normalizeSessionRecord(env.data as QuizSessionRecord) : null;
  return sanitizeForFirestore({
    ...(normalized ?? {}),
    cloudId: env.key,
    updatedAt: env.updatedAt,
  });
}

export function serializeErrorForCloud(env: CloudErrorBankDoc): Record<string, unknown> {
  if (env.deletedAt) {
    return sanitizeForFirestore({ questionId: env.key, updatedAt: env.updatedAt, deletedAt: env.deletedAt });
  }
  return sanitizeForFirestore({
    ...(env.data ? normalizeErrorBankItem(env.data) : { questionId: env.key }),
    updatedAt: env.updatedAt,
  });
}

export function serializeAtomicForCloud(doc: CloudAtomicDoc): Record<string, unknown> {
  return sanitizeForFirestore({
    identityText: doc.identityText,
    habitStackCue: doc.habitStackCue,
    habitStackAction: doc.habitStackAction,
    completedDates: doc.completedDates,
    totalVotes: doc.totalVotes,
    updatedAt: doc.updatedAt,
  });
}

export function parseRemoteLearningPathDoc(
  raw: Record<string, unknown> | undefined,
): Partial<CloudLearningPathDoc> | null {
  if (!raw) return null;
  return normalizeLearningPathState(raw);
}

export function serializeLearningPathForCloud(doc: CloudLearningPathDoc): Record<string, unknown> {
  return sanitizeForFirestore({
    startDate: doc.startDate,
    capacityMode: doc.capacityMode,
    subStepChecks: doc.subStepChecks,
    masteryMap: doc.masteryMap,
    feynmanNotes: doc.feynmanNotes,
    customLinks: doc.customLinks,
    updatedAt: doc.updatedAt,
  });
}

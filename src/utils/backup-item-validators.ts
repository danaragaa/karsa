import type { ErrorBankItem, QuizSessionRecord } from '../types/snbt';
import type { TopicProgressRecord } from '../types/study';
import type { TryoutWorkspaceRecord } from '../types/tryout';
import { normalizeSubtestCode, normalizeSubtestOrAll } from './subtest-code.ts';

const VALID_SESSION_MODES = new Set(['practice', 'simulation', 'error_bank']);
const VALID_TOPIC_STATUSES = new Set(['belum', 'paham', 'lulus']);
const VALID_PRESETS = new Set(['full_195', 'half_97']);
const VALID_DIFFICULTIES = new Set(['utbk', 'hots']);
const VALID_MISTAKE_REASONS = new Set(['konsep', 'teliti', 'waktu', 'jebakan']);

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function isNonNegNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isOptionalNonNegInt(value: unknown, max?: number): boolean {
  if (value === undefined) return true;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) return false;
  return max === undefined ? true : value <= max;
}

export function isValidSession(item: unknown): item is QuizSessionRecord {
  if (!isRecord(item)) return false;
  if (
    !isNonEmptyString(item.packageId) ||
    typeof item.packageTitle !== 'string' ||
    !VALID_SESSION_MODES.has(String(item.mode)) ||
    normalizeSubtestOrAll(item.subtest) === undefined ||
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
      normalizeSubtestCode(a.subtest) !== undefined &&
      typeof a.isCorrect === 'boolean' &&
      isNonNegNumber(a.timeSpentSeconds),
  );
}

export function isValidErrorBankItem(item: unknown): item is ErrorBankItem {
  if (!isRecord(item)) return false;
  if (
    !isNonEmptyString(item.questionId) ||
    !isNonEmptyString(item.packageId) ||
    normalizeSubtestCode(item.subtest) === undefined ||
    !isNonNegNumber(item.wrongCount) ||
    !isNonNegNumber(item.consecutiveCorrect) ||
    typeof item.lastWrongAt !== 'string' ||
    typeof item.mastered !== 'boolean'
  ) {
    return false;
  }

  if (
    item.mistakeReason !== undefined &&
    (typeof item.mistakeReason !== 'string' || !VALID_MISTAKE_REASONS.has(item.mistakeReason))
  ) {
    return false;
  }
  if (!isOptionalNonNegInt(item.srsStage, 5)) return false;
  if (item.nextReviewAt !== undefined && !isNonNegNumber(item.nextReviewAt)) return false;
  if (item.lastReviewedAt !== undefined && !isNonNegNumber(item.lastReviewedAt)) return false;
  if (!isOptionalNonNegInt(item.lapses)) return false;

  return true;
}

export function normalizeTopicProgress(item: unknown): TopicProgressRecord | null {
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

export function isValidWorkspace(item: unknown): item is TryoutWorkspaceRecord {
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

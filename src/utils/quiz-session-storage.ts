import { db } from '../db/database.ts';
import type { QuizSessionRecord, SubtestCode, UserAnswer } from '../types/snbt';
import type { EliminatedOptionsMap } from './option-elimination';
import { normalizeSubtestCode, SUBTEST_CODES } from './subtest-code.ts';

const STORAGE_KEY = 'karsa:quiz-session-drafts:v2';
const LEGACY_STORAGE_KEY = 'karsa:quiz-session-drafts:v1';
const MAX_DRAFT_AGE_MS = 14 * 24 * 60 * 60 * 1000;
const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'] as const;

export interface QuizSessionDraft {
  packageId: string;
  packageTitle: string;
  mode: QuizSessionRecord['mode'];
  currentIndex: number;
  sectionIndex: number;
  sectionCode: SubtestCode | null;
  subtestFilter: SubtestCode | null;
  strictPu: boolean;
  isTransitioning: boolean;
  answers: Record<string, UserAnswer>;
  checkedIds: string[];
  flaggedIds: string[];
  eliminatedOptions: EliminatedOptionsMap;
  remainingSeconds: number | null;
  elapsedSeconds: number;
  timeSpent: Record<string, number>;
  answeredCount: number;
  totalQuestions: number;
  startedAt: string;
  savedAt: string;
  timerPaused: boolean;
  atomic?: boolean;
  untimed?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonNegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isSubtest(value: unknown): value is SubtestCode {
  return typeof value === 'string' && SUBTEST_CODES.includes(value as SubtestCode);
}

function isAnswer(value: unknown): value is UserAnswer {
  if (!isRecord(value)) return false;
  if (value.type === 'single_choice') return OPTION_KEYS.includes(value.selectedKey as typeof OPTION_KEYS[number]);
  if (value.type === 'short_answer') return typeof value.value === 'string';
  if (value.type !== 'complex_table' || !isRecord(value.selections)) return false;
  return Object.values(value.selections).every((choice) => choice === 0 || choice === 1);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isValidDraft(value: unknown): value is QuizSessionDraft {
  if (!isRecord(value)) return false;
  const isTimestamp = (item: unknown) => typeof item === 'string' && Number.isFinite(Date.parse(item));
  const validMap = (item: unknown, validate: (value: unknown) => boolean) =>
    isRecord(item) && Object.values(item).every(validate);
  const validSubtest = (item: unknown) => item === null || isSubtest(item);
  return Boolean(
    typeof value.packageId === 'string' && value.packageId.length > 0 &&
    typeof value.packageTitle === 'string' &&
    ['practice', 'simulation', 'error_bank'].includes(String(value.mode)) &&
    Number.isInteger(value.currentIndex) && isNonNegative(value.currentIndex) &&
    Number.isInteger(value.sectionIndex) && isNonNegative(value.sectionIndex) &&
    validSubtest(value.sectionCode) && validSubtest(value.subtestFilter) &&
    typeof value.strictPu === 'boolean' && typeof value.isTransitioning === 'boolean' &&
    validMap(value.answers, isAnswer) && isStringArray(value.checkedIds) &&
    isStringArray(value.flaggedIds) &&
    validMap(value.eliminatedOptions, (keys) =>
      Array.isArray(keys) && keys.every((key) => OPTION_KEYS.includes(key as typeof OPTION_KEYS[number]))
    ) &&
    (value.remainingSeconds === null || isNonNegative(value.remainingSeconds)) &&
    isNonNegative(value.elapsedSeconds) && validMap(value.timeSpent, isNonNegative) &&
    Number.isInteger(value.answeredCount) && isNonNegative(value.answeredCount) &&
    Number.isInteger(value.totalQuestions) && isNonNegative(value.totalQuestions) &&
    isTimestamp(value.startedAt) && isTimestamp(value.savedAt) &&
    typeof value.timerPaused === 'boolean' &&
    (value.atomic === undefined || typeof value.atomic === 'boolean') &&
    (value.untimed === undefined || typeof value.untimed === 'boolean')
  );
}

function draftKey(draft: Pick<QuizSessionDraft, 'packageId' | 'mode'>): string {
  return `${draft.packageId}::${draft.mode}`;
}

function normalizeDraftSubtestFields(raw: unknown): unknown {
  if (!isRecord(raw)) return raw;
  const sectionCode = raw.sectionCode === null ? null : normalizeSubtestCode(raw.sectionCode) ?? raw.sectionCode;
  const subtestFilter = raw.subtestFilter === null ? null : normalizeSubtestCode(raw.subtestFilter) ?? raw.subtestFilter;
  if (sectionCode === raw.sectionCode && subtestFilter === raw.subtestFilter) return raw;
  return { ...raw, sectionCode, subtestFilter };
}

function readDrafts(): QuizSessionDraft[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (!isRecord(parsed)) throw new Error('Format draf tidak valid');
      return Object.values(parsed).map(normalizeDraftSubtestFields).filter(isValidDraft);
    }
  } catch {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* Storage may be unavailable. */ }
  }
  return migrateLegacyDrafts();
}

function writeDrafts(drafts: QuizSessionDraft[]): boolean {
  try {
    if (drafts.length) {
      const indexed = Object.fromEntries(drafts.map((draft) => [draftKey(draft), draft]));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(indexed));
    }
    else localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    // Keep the quiz usable when browser storage is unavailable or full.
    return false;
  }
}

function migrateLegacyDrafts(): QuizSessionDraft[] {
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('Format draf lama tidak valid');
    const drafts = parsed.map(normalizeDraftSubtestFields).filter(isValidDraft);
    if (writeDrafts(drafts) && drafts.length) localStorage.removeItem(LEGACY_STORAGE_KEY);
    return drafts;
  } catch {
    try { localStorage.removeItem(LEGACY_STORAGE_KEY); } catch { /* Storage may be unavailable. */ }
    return [];
  }
}

function pruneExpired(drafts: QuizSessionDraft[], now = Date.now()): QuizSessionDraft[] {
  const fresh = drafts.filter((draft) => {
    const savedAt = Date.parse(draft.savedAt);
    return Number.isFinite(savedAt) && now - savedAt <= MAX_DRAFT_AGE_MS;
  });
  if (fresh.length !== drafts.length) writeDrafts(fresh);
  return fresh;
}

export function saveQuizDraft(draft: QuizSessionDraft): void {
  if (!isValidDraft(draft)) return;
  const drafts = pruneExpired(readDrafts()).filter((item) => draftKey(item) !== draftKey(draft));
  writeDrafts([...drafts, draft]);
}

export function getQuizDraft(packageId: string, mode: QuizSessionDraft['mode']): QuizSessionDraft | null {
  return pruneExpired(readDrafts()).find((draft) => draftKey(draft) === `${packageId}::${mode}`) ?? null;
}

async function readExistingPackageIds(): Promise<Set<string> | null> {
  try {
    return new Set((await db.packages.toArray()).map((pkg) => pkg.id));
  } catch {
    return null;
  }
}

export async function getLatestQuizDraft(
  existingPackageIds?: readonly string[],
): Promise<QuizSessionDraft | null> {
  let drafts = pruneExpired(readDrafts());
  const available = existingPackageIds
    ? new Set(existingPackageIds)
    : await readExistingPackageIds();
  if (available) {
    const valid = drafts.filter((draft) => available.has(draft.packageId));
    if (valid.length !== drafts.length) writeDrafts(valid);
    drafts = valid;
  }
  return [...drafts].sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt))[0] ?? null;
}

export function clearQuizDraft(packageId: string, mode: QuizSessionDraft['mode']): void {
  writeDrafts(readDrafts().filter((draft) => draftKey(draft) !== `${packageId}::${mode}`));
}

export function clearAllQuizDrafts(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch { /* Storage may be unavailable. */ }
}

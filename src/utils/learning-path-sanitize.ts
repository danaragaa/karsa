import { DEFAULT_STUDY_START_DATE } from '../data/learning-path-schedule.ts';
import { isValidLocalDateString } from './atomic-habits-store.ts';
import type {
  CapacityMode,
  LearningPathState,
  LinkEntry,
  MasteryEntry,
  NoteEntry,
  SubStepCheckEntry,
} from './learning-path-store.ts';

function readTs(raw: unknown): number {
  return typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 ? Math.trunc(raw) : 0;
}

export function isValidHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function createEmptyLearningPathState(): LearningPathState {
  return {
    startDate: DEFAULT_STUDY_START_DATE,
    capacityMode: 'standard',
    subStepChecks: {},
    masteryMap: {},
    feynmanNotes: {},
    customLinks: {},
    updatedAt: 0,
  };
}

function asObj(raw: unknown): Record<string, unknown> | null {
  return raw && typeof raw === 'object' && !Array.isArray(raw)
    ? (raw as Record<string, unknown>)
    : null;
}

function sanitizeChecks(raw: unknown): Record<string, SubStepCheckEntry> {
  const src = asObj(raw);
  if (!src) return {};
  const out: Record<string, SubStepCheckEntry> = {};
  for (const [k, v] of Object.entries(src)) {
    const e = asObj(v);
    if (e && typeof e.checked === 'boolean') {
      out[k] = { checked: e.checked, updatedAt: readTs(e.updatedAt) };
    }
  }
  return out;
}

function sanitizeMastery(raw: unknown): Record<string, MasteryEntry> {
  const src = asObj(raw);
  if (!src) return {};
  const out: Record<string, MasteryEntry> = {};
  for (const [k, v] of Object.entries(src)) {
    const e = asObj(v);
    if (e && (e.status === 'todo' || e.status === 'learning' || e.status === 'passed')) {
      out[k] = { status: e.status, updatedAt: readTs(e.updatedAt) };
    }
  }
  return out;
}

function sanitizeNotes(raw: unknown): Record<string, NoteEntry> {
  const src = asObj(raw);
  if (!src) return {};
  const out: Record<string, NoteEntry> = {};
  for (const [k, v] of Object.entries(src)) {
    const e = asObj(v);
    if (e && typeof e.text === 'string') {
      out[k] = { text: e.text.slice(0, 600), updatedAt: readTs(e.updatedAt) };
    }
  }
  return out;
}

function sanitizeLinks(raw: unknown): Record<string, LinkEntry> {
  const src = asObj(raw);
  if (!src) return {};
  const out: Record<string, LinkEntry> = {};
  for (const [k, v] of Object.entries(src)) {
    const e = asObj(v);
    if (e && typeof e.url === 'string') {
      const trimmed = e.url.trim();
      if (!trimmed || isValidHttpUrl(trimmed)) {
        out[k] = { url: trimmed, updatedAt: readTs(e.updatedAt) };
      }
    }
  }
  return out;
}

export function normalizeLearningPathState(raw: unknown): LearningPathState {
  const obj = asObj(raw) ?? {};
  const capacityMode: CapacityMode =
    obj.capacityMode === 'light' || obj.capacityMode === 'full' ? obj.capacityMode : 'standard';
  const startDate = isValidLocalDateString(obj.startDate)
    ? obj.startDate.trim()
    : DEFAULT_STUDY_START_DATE;
  return {
    startDate,
    capacityMode,
    subStepChecks: sanitizeChecks(obj.subStepChecks),
    masteryMap: sanitizeMastery(obj.masteryMap),
    feynmanNotes: sanitizeNotes(obj.feynmanNotes),
    customLinks: sanitizeLinks(obj.customLinks),
    updatedAt: readTs(obj.updatedAt),
  };
}

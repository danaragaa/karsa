import { scheduleCloudPush } from './cloud-sync-trigger.ts';

export const ATOMIC_STORAGE_KEY = 'karsa.atomicHabits.v1';
const MAX_HISTORY_DAYS = 90;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const DEFAULT_ATOMIC_PROFILE = {
  identityText: 'Pembelajar yang hadir setiap hari (1% lebih kuat)',
  habitStackCue: 'Setelah menyeduh kopi hitam pagi',
  habitStackAction: 'mengerjakan 3 soal mikro di meja belajar',
} as const;

export interface AtomicHabitsState {
  identityText: string;
  habitStackCue: string;
  habitStackAction: string;
  completedDates: string[];
  totalVotes: number;
  updatedAt?: number;
}

export interface AtomicPreferencesInput {
  identityText: string;
  habitStackCue: string;
  habitStackAction: string;
}

export interface DayStripCell {
  date: string;
  status: 'done' | 'missed' | 'today';
  isToday: boolean;
}

export type AtomicRecoveryStatus = 'done_today' | 'missed_yesterday' | 'ready';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const memoryFallback = new Map<string, string>();

function getStorage(customStorage?: StorageLike): StorageLike {
  if (customStorage) return customStorage;
  if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  return {
    getItem: (k) => memoryFallback.get(k) ?? null,
    setItem: (k, v) => { memoryFallback.set(k, v); },
  };
}

export function getLocalDateString(date: Date = new Date()): string {
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidLocalDateString(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const m = DATE_RE.exec(raw.trim());
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

export function shiftDateString(dateStr: string, deltaDays: number): string {
  const safeBase = isValidLocalDateString(dateStr) ? dateStr : getLocalDateString();
  const [y, m, d] = safeBase.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = String(utc.getUTCFullYear()).padStart(4, '0');
  const mm = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(utc.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function sanitizeDates(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<string>();
  for (const item of raw) {
    if (isValidLocalDateString(item)) valid.add(item.trim());
  }
  return Array.from(valid).sort().slice(-MAX_HISTORY_DAYS);
}

function cleanText(raw: unknown, fallback: string, maxLen = 120): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

export function normalizeAtomicHabitsState(raw: unknown): AtomicHabitsState {
  const obj = raw && typeof raw === 'object' && !Array.isArray(raw)
    ? (raw as Record<string, unknown>)
    : {};
  const completedDates = sanitizeDates(obj.completedDates);
  const rawVotes = typeof obj.totalVotes === 'number' && Number.isFinite(obj.totalVotes) && obj.totalVotes >= 0
    ? Math.trunc(obj.totalVotes)
    : 0;
  const updatedAt = typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) && obj.updatedAt >= 0
    ? Math.trunc(obj.updatedAt)
    : undefined;
  return {
    identityText: cleanText(obj.identityText, DEFAULT_ATOMIC_PROFILE.identityText),
    habitStackCue: cleanText(obj.habitStackCue, DEFAULT_ATOMIC_PROFILE.habitStackCue),
    habitStackAction: cleanText(obj.habitStackAction, DEFAULT_ATOMIC_PROFILE.habitStackAction),
    completedDates,
    totalVotes: Math.max(rawVotes, completedDates.length),
    ...(updatedAt !== undefined ? { updatedAt } : {}),
  };
}

export function loadAtomicHabits(customStorage?: StorageLike): AtomicHabitsState {
  try {
    const raw = getStorage(customStorage).getItem(ATOMIC_STORAGE_KEY);
    if (!raw) return normalizeAtomicHabitsState(null);
    return normalizeAtomicHabitsState(JSON.parse(raw));
  } catch {
    return normalizeAtomicHabitsState(null);
  }
}

function persistAtomicHabits(state: AtomicHabitsState, customStorage?: StorageLike): AtomicHabitsState {
  const safe = normalizeAtomicHabitsState(state);
  try {
    getStorage(customStorage).setItem(ATOMIC_STORAGE_KEY, JSON.stringify(safe));
    if (!customStorage && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('karsa:atomic-updated'));
    }
  } catch {
    // Abaikan jika penyimpanan lokal penuh atau dibatasi.
  }
  return safe;
}

export function saveAtomicPreferences(
  prefs: AtomicPreferencesInput,
  customStorage?: StorageLike,
): AtomicHabitsState {
  const current = loadAtomicHabits(customStorage);
  const saved = persistAtomicHabits(
    {
      ...current,
      identityText: cleanText(prefs.identityText, DEFAULT_ATOMIC_PROFILE.identityText),
      habitStackCue: cleanText(prefs.habitStackCue, DEFAULT_ATOMIC_PROFILE.habitStackCue),
      habitStackAction: cleanText(prefs.habitStackAction, DEFAULT_ATOMIC_PROFILE.habitStackAction),
      updatedAt: Date.now(),
    },
    customStorage,
  );
  if (!customStorage) scheduleCloudPush();
  return saved;
}

/** Record today's attendance once per calendar day; never resets totalVotes. */
export function markAtomicCheckIn(
  todayStr: string = getLocalDateString(),
  customStorage?: StorageLike,
): AtomicHabitsState {
  const targetDay = isValidLocalDateString(todayStr) ? todayStr.trim() : getLocalDateString();
  const current = loadAtomicHabits(customStorage);
  if (current.completedDates.includes(targetDay)) return current;

  const completedDates = [...current.completedDates, targetDay].sort().slice(-MAX_HISTORY_DAYS);
  const totalVotes = Math.max(current.totalVotes + 1, completedDates.length);
  const saved = persistAtomicHabits(
    { ...current, completedDates, totalVotes, updatedAt: Date.now() },
    customStorage,
  );
  if (!customStorage) scheduleCloudPush();
  return saved;
}

/** Applies a merged cloud Atomic Habits state locally without re-triggering push. */
export function applyCloudAtomicState(
  state: AtomicHabitsState,
  customStorage?: StorageLike,
): AtomicHabitsState {
  return persistAtomicHabits(state, customStorage);
}

export function getFourteenDayStrip(
  todayStr: string = getLocalDateString(),
  stateOrStorage?: AtomicHabitsState | StorageLike,
): DayStripCell[] {
  const safeToday = isValidLocalDateString(todayStr) ? todayStr.trim() : getLocalDateString();
  const state = stateOrStorage && 'completedDates' in stateOrStorage
    ? normalizeAtomicHabitsState(stateOrStorage)
    : loadAtomicHabits(stateOrStorage);
  const completed = new Set(state.completedDates);

  const strip: DayStripCell[] = [];
  for (let delta = -13; delta <= 0; delta += 1) {
    const date = shiftDateString(safeToday, delta);
    const isToday = delta === 0;
    const isDone = completed.has(date);
    const status: DayStripCell['status'] = isDone ? 'done' : isToday ? 'today' : 'missed';
    strip.push({ date, status, isToday });
  }
  return strip;
}

export function getRecoveryStatus(
  todayStr: string = getLocalDateString(),
  stateOrStorage?: AtomicHabitsState | StorageLike,
): AtomicRecoveryStatus {
  const safeToday = isValidLocalDateString(todayStr) ? todayStr.trim() : getLocalDateString();
  const state = stateOrStorage && 'completedDates' in stateOrStorage
    ? normalizeAtomicHabitsState(stateOrStorage)
    : loadAtomicHabits(stateOrStorage);
  const completed = new Set(state.completedDates);

  if (completed.has(safeToday)) return 'done_today';

  const yesterday = shiftDateString(safeToday, -1);
  if (completed.has(yesterday)) return 'ready';

  const hasPriorActivity =
    state.totalVotes > 0 || state.completedDates.some((d) => d < safeToday);
  return hasPriorActivity ? 'missed_yesterday' : 'ready';
}

export function buildAtomicLogLine(state: AtomicHabitsState): string {
  return `Gap Year Log — Hadir di Karsa (total ${state.totalVotes} hari).`;
}

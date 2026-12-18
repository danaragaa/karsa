import type {
  ErrorBankItem,
  QuestionPackage,
  QuizSessionRecord,
  SubtestCode,
} from '../types/snbt';
import type { TryoutWorkspaceRecord } from '../types/tryout';

export const SUBTEST_CODES: readonly SubtestCode[] = [
  'PU', 'PPU', 'PBM', 'PK', 'LIP', 'LBE', 'PM',
];

export const SUBTEST_DISPLAY_NAMES: Record<SubtestCode, string> = {
  PU: 'Penalaran Umum',
  PPU: 'Pengetahuan & Pemahaman Umum',
  PBM: 'Pemahaman Bacaan & Menulis',
  PK: 'Pengetahuan Kuantitatif',
  LIP: 'Literasi Ilmu Pengetahuan',
  LBE: 'Literasi Bahasa Inggris',
  PM: 'Penalaran Matematika',
};

export const SUBTEST_2027_SPEC: Record<
  SubtestCode,
  { name: string; officialCount: number; formerHint?: string }
> = {
  PU: { name: 'Penalaran Umum', officialCount: 30, formerHint: '10 Induktif · 10 Deduktif · 10 Kuantitatif' },
  PPU: { name: 'Pengetahuan & Pemahaman Umum', officialCount: 20 },
  PBM: { name: 'Pemahaman Bacaan & Menulis', officialCount: 20 },
  PK: { name: 'Pengetahuan Kuantitatif', officialCount: 20 },
  LIP: { name: 'Literasi Ilmu Pengetahuan', officialCount: 30, formerHint: 'Sebelumnya LBI' },
  LBE: { name: 'Literasi Bahasa Inggris', officialCount: 20, formerHint: 'Sebelumnya Literasi dalam Bahasa Inggris' },
  PM: { name: 'Penalaran Matematika', officialCount: 20 },
};

const SUBTEST_ALIASES: Record<string, SubtestCode> = {
  pu: 'PU',
  'penalaran umum': 'PU',
  ppu: 'PPU',
  'pengetahuan & pemahaman umum': 'PPU',
  'pengetahuan dan pemahaman umum': 'PPU',
  pbm: 'PBM',
  'pemahaman bacaan & menulis': 'PBM',
  'pemahaman bacaan dan menulis': 'PBM',
  pk: 'PK',
  'pengetahuan kuantitatif': 'PK',
  lip: 'LIP',
  'literasi ilmu pengetahuan': 'LIP',
  lbi: 'LIP',
  'literasi dalam bahasa indonesia': 'LIP',
  'literasi bahasa indonesia': 'LIP',
  lbe: 'LBE',
  'literasi bahasa inggris': 'LBE',
  'literasi dalam bahasa inggris': 'LBE',
  pm: 'PM',
  'penalaran matematika': 'PM',
};

/** Normalize any subtest string (including legacy 'LBI') to canonical SNBT 2027 codes. */
export function normalizeSubtestCode(raw: unknown): SubtestCode | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return undefined;
  if (SUBTEST_ALIASES[cleaned]) return SUBTEST_ALIASES[cleaned];
  const upper = cleaned.toUpperCase();
  if (upper === 'LBI') return 'LIP';
  return SUBTEST_CODES.includes(upper as SubtestCode) ? (upper as SubtestCode) : undefined;
}

export function normalizeSubtestOrAll(raw: unknown): SubtestCode | 'ALL' | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (trimmed.toUpperCase() === 'ALL') return 'ALL';
  return normalizeSubtestCode(trimmed);
}

export function normalizeSubtestSectionName(code: SubtestCode, rawName?: string): string {
  const trimmed = typeof rawName === 'string' ? rawName.trim() : '';
  if (!trimmed) return SUBTEST_DISPLAY_NAMES[code];
  const lower = trimmed.toLowerCase();
  if (code === 'LIP' && (lower === 'literasi dalam bahasa indonesia' || lower === 'literasi bahasa indonesia')) {
    return SUBTEST_DISPLAY_NAMES.LIP;
  }
  if (code === 'LBE' && lower === 'literasi dalam bahasa inggris') {
    return SUBTEST_DISPLAY_NAMES.LBE;
  }
  return trimmed;
}

export function normalizePackageSubtests(pkg: QuestionPackage): QuestionPackage {
  let changed = false;
  const subtests = pkg.subtests.map((section) => {
    const code = normalizeSubtestCode(section.code) ?? section.code;
    const name = normalizeSubtestSectionName(code, section.name);
    let qChanged = false;
    const questions = section.questions.map((q) => {
      const qSub = normalizeSubtestCode(q.subtest) ?? code;
      if (qSub === q.subtest) return q;
      qChanged = true;
      return { ...q, subtest: qSub };
    });
    if (code === section.code && name === section.name && !qChanged) return section;
    changed = true;
    return { ...section, code, name, questions };
  });
  return changed ? { ...pkg, subtests } : pkg;
}

export function normalizeSessionRecord(session: QuizSessionRecord): QuizSessionRecord {
  const subtest = normalizeSubtestOrAll(session.subtest) ?? session.subtest;
  let attChanged = false;
  const attempts = (Array.isArray(session.attempts) ? session.attempts : []).map((a) => {
    const code = normalizeSubtestCode(a.subtest) ?? a.subtest;
    if (code === a.subtest) return a;
    attChanged = true;
    return { ...a, subtest: code };
  });
  return subtest === session.subtest && !attChanged ? session : { ...session, subtest, attempts };
}

export function normalizeErrorBankItem(item: ErrorBankItem): ErrorBankItem {
  const subtest = normalizeSubtestCode(item.subtest) ?? item.subtest;
  return subtest === item.subtest ? item : { ...item, subtest };
}

export function normalizeTryoutWorkspace(ws: TryoutWorkspaceRecord): TryoutWorkspaceRecord {
  let changed = false;
  const slots = ws.slots.map((slot) => {
    const subtest = normalizeSubtestCode(slot.subtest) ?? slot.subtest;
    const name = normalizeSubtestSectionName(subtest, slot.name);
    let qChanged = false;
    const questions = slot.questions.map((q) => {
      const qSub = normalizeSubtestCode(q.subtest) ?? subtest;
      if (qSub === q.subtest) return q;
      qChanged = true;
      return { ...q, subtest: qSub };
    });
    if (subtest === slot.subtest && name === slot.name && !qChanged) return slot;
    changed = true;
    return { ...slot, subtest, name, questions };
  });
  return changed ? { ...ws, slots } : ws;
}

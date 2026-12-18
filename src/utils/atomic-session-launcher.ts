import type {
  ErrorBankItem,
  Passage,
  Question,
  QuestionPackage,
  SubtestCode,
  SubtestSection,
} from '../types/snbt';
import { calculateSubtestDurationSeconds } from './pacing-benchmark.ts';
import type { LoadedQuizBundle } from './quiz-loader.ts';
import { getNormalizedSrsState, sortErrorBankForDrill } from './srs-scheduler.ts';
import {
  normalizeErrorBankItem,
  normalizePackageSubtests,
  SUBTEST_DISPLAY_NAMES,
} from './subtest-code.ts';

export const ATOMIC_PACKAGE_ID = 'atomic-micro';

interface PoolEntry {
  question: Question;
  pkg: QuestionPackage;
  passageLookup: Map<string, Passage>;
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function buildAtomicQuizUrl(excludeQuestionIds: readonly string[] = []): string {
  const params = new URLSearchParams({
    mode: 'practice',
    atomic: '1',
    untimed: '1',
    run: Date.now().toString(36),
  });
  if (excludeQuestionIds.length > 0) {
    params.set('exclude', excludeQuestionIds.slice(0, 12).join(','));
  }
  return `/quiz?${params.toString()}`;
}

export function buildAtomicMicroBundle(
  rawPackages: QuestionPackage[],
  rawErrorItems: ErrorBankItem[],
  options: {
    excludeQuestionIds?: readonly string[];
    count?: number;
    now?: number;
    rng?: () => number;
  } = {},
): LoadedQuizBundle | null {
  const {
    excludeQuestionIds = [],
    count = 3,
    now = Date.now(),
    rng = Math.random,
  } = options;

  const packages = rawPackages.map(normalizePackageSubtests);
  const errorItems = rawErrorItems.map(normalizeErrorBankItem);

  const byPkgQuestion = new Map<string, PoolEntry>();
  const globalByQuestion = new Map<string, PoolEntry>();
  const uniquePool: PoolEntry[] = [];

  for (const pkg of packages) {
    const passageLookup = new Map(pkg.passages.map((p) => [p.id, p]));
    for (const section of pkg.subtests) {
      for (const question of section.questions) {
        const entry: PoolEntry = { question, pkg, passageLookup };
        byPkgQuestion.set(`${pkg.id}::${question.id}`, entry);
        if (!globalByQuestion.has(question.id)) {
          globalByQuestion.set(question.id, entry);
          uniquePool.push(entry);
        }
      }
    }
  }

  if (uniquePool.length === 0) return null;

  const excludeSet = new Set(excludeQuestionIds);
  const selected: PoolEntry[] = [];
  const selectedIds = new Set<string>();

  const pushUnique = (entry: PoolEntry, honorExclude: boolean): boolean => {
    if (selected.length >= count) return false;
    if (selectedIds.has(entry.question.id)) return false;
    if (honorExclude && excludeSet.has(entry.question.id)) return false;
    selected.push(entry);
    selectedIds.add(entry.question.id);
    return true;
  };

  // 1. Prioritaskan soal dari errorBank yang belum dikuasai
  const activeErrors = sortErrorBankForDrill(
    errorItems.filter((item) => !getNormalizedSrsState(item, now).mastered),
    now,
  );
  for (const item of activeErrors) {
    if (selected.length >= count) break;
    const entry =
      byPkgQuestion.get(`${item.packageId}::${item.questionId}`) ??
      globalByQuestion.get(item.questionId);
    if (entry) pushUnique(entry, true);
  }

  // 2. Lengkapi dari paket lokal secara acak (hindari soal yang baru saja dikerjakan bila memungkinkan)
  const shuffledPool = shuffleWithRng(uniquePool, rng);
  for (const entry of shuffledPool) {
    if (selected.length >= count) break;
    pushUnique(entry, true);
  }

  // 3. Jika total soal lokal <= excludeSet, izinkan pengulangan agar tetap tersedia 3 soal
  if (selected.length < Math.min(count, uniquePool.length)) {
    for (const item of activeErrors) {
      if (selected.length >= count) break;
      const entry =
        byPkgQuestion.get(`${item.packageId}::${item.questionId}`) ??
        globalByQuestion.get(item.questionId);
      if (entry) pushUnique(entry, false);
    }
    for (const entry of shuffledPool) {
      if (selected.length >= count) break;
      pushUnique(entry, false);
    }
  }

  const passageMap = new Map<string, Passage>();
  const questionPackageMap: Record<string, string> = {};
  const sections: SubtestSection[] = [];

  for (const entry of selected) {
    questionPackageMap[entry.question.id] = entry.pkg.id;
    let resolvedQuestion: Question = entry.question;
    if (entry.question.passageId) {
      const sourcePassage = entry.passageLookup.get(entry.question.passageId);
      if (sourcePassage) {
        const namespacedId = `${entry.pkg.id}::${entry.question.passageId}`;
        if (!passageMap.has(namespacedId)) {
          passageMap.set(namespacedId, { ...sourcePassage, id: namespacedId });
        }
        resolvedQuestion = { ...entry.question, passageId: namespacedId };
      } else {
        resolvedQuestion = { ...entry.question, passageId: undefined };
      }
    }

    const code: SubtestCode = resolvedQuestion.subtest;
    const prev = sections[sections.length - 1];
    if (prev && prev.code === code) {
      prev.questions.push(resolvedQuestion);
      prev.durationSeconds = calculateSubtestDurationSeconds(code, prev.questions.length);
    } else {
      sections.push({
        code,
        name: SUBTEST_DISPLAY_NAMES[code],
        durationSeconds: calculateSubtestDurationSeconds(code, 1),
        questions: [resolvedQuestion],
      });
    }
  }

  const syntheticPkg: QuestionPackage = {
    id: ATOMIC_PACKAGE_ID,
    title: 'Misi 2 Menit · Mode Atomic',
    version: '1.0.0',
    createdAt: packages[0]?.createdAt ?? new Date().toISOString(),
    passages: Array.from(passageMap.values()),
    subtests: sections,
  };

  return {
    pkg: syntheticPkg,
    resolvedMode: 'practice',
    sections,
    passageMap,
    questionPackageMap,
    strictPu: false,
    isAtomic: true,
    isUntimed: true,
  };
}

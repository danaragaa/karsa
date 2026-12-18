import type {
  ErrorBankItem,
  MistakeReason,
  Passage,
  Question,
  QuestionPackage,
  SubtestCode,
  SubtestSection,
} from '../types/snbt';
import {
  getNormalizedSrsState,
  isItemDue,
  sortErrorBankForDrill,
} from './srs-scheduler';
import {
  normalizeErrorBankItem,
  normalizePackageSubtests,
  normalizeSubtestCode,
} from './subtest-code';

export type ErrorDrillScope = 'due' | 'scheduled' | 'all';

export interface ErrorDrillOptions {
  scope?: ErrorDrillScope;
  reasonFilter?: MistakeReason | null;
  now?: number;
}

export interface ErrorDrillBundle {
  pkg: QuestionPackage;
  sections: SubtestSection[];
  passageMap: Map<string, Passage>;
  questionPackageMap: Record<string, string>;
}

interface IndexedQuestion {
  question: Question;
  subtestName: string;
  pkg: QuestionPackage;
  passageLookup: Map<string, Passage>;
}

export function buildErrorDrillBundle(
  packages: QuestionPackage[],
  errorItems: ErrorBankItem[],
  subtestFilter: SubtestCode | null,
  options: ErrorDrillOptions = {},
): ErrorDrillBundle {
  const { scope = 'due', reasonFilter = null, now = Date.now() } = options;
  const normalizedFilter = subtestFilter ? normalizeSubtestCode(subtestFilter) ?? subtestFilter : null;

  const matching = errorItems.map(normalizeErrorBankItem).filter((item) => {
    const state = getNormalizedSrsState(item, now);
    if (state.mastered) return false;
    if (scope === 'due' && !isItemDue(item, now)) return false;
    if (scope === 'scheduled' && isItemDue(item, now)) return false;
    if (normalizedFilter && item.subtest !== normalizedFilter) return false;
    if (reasonFilter && item.mistakeReason !== reasonFilter) return false;
    return true;
  });

  const activeErrors = sortErrorBankForDrill(matching, now);

  const byPkgQuestion = new Map<string, IndexedQuestion>();
  const globalByQuestion = new Map<string, IndexedQuestion>();

  for (const pkg of packages.map(normalizePackageSubtests)) {
    const passageLookup = new Map(pkg.passages.map((p) => [p.id, p]));
    for (const section of pkg.subtests) {
      for (const question of section.questions) {
        const entry: IndexedQuestion = {
          question,
          subtestName: section.name,
          pkg,
          passageLookup,
        };
        byPkgQuestion.set(`${pkg.id}::${question.id}`, entry);
        if (!globalByQuestion.has(question.id)) {
          globalByQuestion.set(question.id, entry);
        }
      }
    }
  }

  const sectionMap = new Map<SubtestCode, SubtestSection>();
  const passageMap = new Map<string, Passage>();
  const questionPackageMap: Record<string, string> = {};
  const addedQuestionIds = new Set<string>();

  for (const item of activeErrors) {
    if (addedQuestionIds.has(item.questionId)) continue;
    const entry =
      byPkgQuestion.get(`${item.packageId}::${item.questionId}`) ??
      globalByQuestion.get(item.questionId);
    if (!entry) continue;

    addedQuestionIds.add(entry.question.id);
    questionPackageMap[entry.question.id] = entry.pkg.id;

    // Remap passageId in-memory per source package; NEVER alter question.id so db.errorBank keys match.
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

    let section = sectionMap.get(resolvedQuestion.subtest);
    if (!section) {
      section = {
        code: resolvedQuestion.subtest,
        name: entry.subtestName,
        durationSeconds: 0,
        questions: [],
      };
      sectionMap.set(resolvedQuestion.subtest, section);
    }
    section.questions.push(resolvedQuestion);
  }

  const sections = Array.from(sectionMap.values());
  const syntheticPkg: QuestionPackage = {
    id: activeErrors[0]?.packageId ?? packages[0]?.id ?? 'error-bank-drill',
    title: normalizedFilter ? `Ulasan Soal · ${normalizedFilter}` : 'Ulasan Soal',
    version: '1.0.0',
    createdAt: packages[0]?.createdAt ?? new Date().toISOString(),
    passages: Array.from(passageMap.values()),
    subtests: sections,
  };

  return { pkg: syntheticPkg, sections, passageMap, questionPackageMap };
}

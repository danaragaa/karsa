import { db, initAndSeedDb } from '../db/database';
import {
  clearActiveSimulationDraft,
  getActiveSimulationDraft,
  resolveResumableDraft,
  type ResolvedSimulationDraft,
} from '../db/simulation-drafts';
import { applyStrictPuSplit } from './strict-pu';
import type {
  Passage,
  Question,
  QuestionPackage,
  QuizSessionRecord,
  SubtestCode,
  SubtestSection,
} from '../types/snbt';

const VALID_SUBTESTS: readonly SubtestCode[] = [
  'PU',
  'PPU',
  'PBM',
  'PK',
  'LBI',
  'LBE',
  'PM',
];

export interface ParsedQuizParams {
  mode: QuizSessionRecord['mode'];
  packageId: string | null;
  subtest: SubtestCode | null;
  resume: boolean;
  strictPu: boolean;
}

export interface LoadedQuizBundle {
  pkg: QuestionPackage;
  sections: SubtestSection[];
  passageMap: Map<string, Passage>;
  questionPackageMap: Record<string, string>;
  resumedDraft?: ResolvedSimulationDraft | null;
  strictPu?: boolean;
}

export function parseQuizParams(searchParams: URLSearchParams): ParsedQuizParams {
  const rawMode = searchParams.get('mode');
  const mode: QuizSessionRecord['mode'] =
    rawMode === 'simulation'
      ? 'simulation'
      : rawMode === 'error_bank'
        ? 'error_bank'
        : 'practice';
  const rawSubtest = searchParams.get('subtest');
  const subtest = VALID_SUBTESTS.find((code) => code === rawSubtest) ?? null;

  return {
    mode,
    packageId: searchParams.get('packageId'),
    subtest,
    resume: searchParams.get('resume') === '1',
    strictPu: searchParams.get('strictPu') === '1',
  };
}

export async function loadQuizBundle(
  params: ParsedQuizParams,
): Promise<LoadedQuizBundle> {
  await initAndSeedDb();
  const packages = await db.packages.toArray();
  if (packages.length === 0) {
    throw new Error('Paket soal tidak ditemukan');
  }

  if (params.mode === 'error_bank') {
    const activeErrors = (await db.errorBank.toArray()).filter(
      (item) => !item.mastered && (!params.subtest || item.subtest === params.subtest),
    );

    const questionLookup = new Map<
      string,
      { question: Question; subtestName: string; packageId: string }
    >();
    const passageMap = new Map<string, Passage>();

    packages.forEach((p) => {
      p.passages.forEach((passage) => passageMap.set(passage.id, passage));
      p.subtests.forEach((section) => {
        section.questions.forEach((q) => {
          questionLookup.set(q.id, {
            question: q,
            subtestName: section.name,
            packageId: p.id,
          });
        });
      });
    });

    const sectionMap = new Map<SubtestCode, SubtestSection>();
    const questionPackageMap: Record<string, string> = {};

    activeErrors.forEach((item) => {
      const entry = questionLookup.get(item.questionId);
      if (!entry) return;
      questionPackageMap[entry.question.id] = entry.packageId;
      let section = sectionMap.get(entry.question.subtest);
      if (!section) {
        section = {
          code: entry.question.subtest,
          name: entry.subtestName,
          durationSeconds: 0,
          questions: [],
        };
        sectionMap.set(entry.question.subtest, section);
      }
      section.questions.push(entry.question);
    });

    const sections = Array.from(sectionMap.values());
    const syntheticPkg: QuestionPackage = {
      id: activeErrors[0]?.packageId ?? packages[0].id,
      title: 'Drill Error Bank',
      version: '1.0.0',
      createdAt: packages[0].createdAt,
      passages: Array.from(passageMap.values()),
      subtests: sections,
    };

    return { pkg: syntheticPkg, sections, passageMap, questionPackageMap };
  }

  const matched = params.packageId
    ? packages.find((p) => p.id === params.packageId)
    : undefined;
  const pkg = matched ?? packages[0];
  const filtered = params.subtest
    ? pkg.subtests.filter((s) => s.code === params.subtest)
    : pkg.subtests;
  const rawSections = filtered.filter((s) => s.questions.length > 0);

  let savedDraft = null;
  let effectiveStrictPu = false;
  if (params.mode === 'simulation') {
    if (params.resume) {
      savedDraft = await getActiveSimulationDraft();
      effectiveStrictPu = Boolean(savedDraft?.strictPu ?? params.strictPu);
    } else {
      effectiveStrictPu = Boolean(params.strictPu);
      await clearActiveSimulationDraft();
    }
  }

  const sections =
    params.mode === 'simulation'
      ? applyStrictPuSplit(rawSections, effectiveStrictPu)
      : rawSections;

  const passageMap = new Map<string, Passage>();
  pkg.passages.forEach((p) => passageMap.set(p.id, p));

  const questionPackageMap: Record<string, string> = {};
  sections.forEach((s) => {
    s.questions.forEach((q) => {
      questionPackageMap[q.id] = pkg.id;
    });
  });

  let resumedDraft: ResolvedSimulationDraft | null = null;
  if (params.mode === 'simulation' && params.resume && savedDraft) {
    const valid = resolveResumableDraft(savedDraft, pkg, sections);
    if (valid) {
      resumedDraft = valid;
    } else {
      await clearActiveSimulationDraft();
    }
  }

  return {
    pkg,
    sections,
    passageMap,
    questionPackageMap,
    resumedDraft,
    strictPu: effectiveStrictPu,
  };
}

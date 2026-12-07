import { db, initAndSeedDb } from '../db/database';
import {
  clearActiveSimulationDraft,
  getActiveSimulationDraft,
  resolveResumableDraft,
  type ResolvedSimulationDraft,
} from '../db/simulation-drafts';
import { buildErrorDrillBundle, type ErrorDrillScope } from './error-drill-loader';
import { applyStrictPuSplit } from './strict-pu';
import type {
  MistakeReason,
  Passage,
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
const VALID_REASONS: readonly MistakeReason[] = ['konsep', 'teliti', 'waktu', 'jebakan'];

export interface ParsedQuizParams {
  mode: QuizSessionRecord['mode'];
  source: 'error-bank' | null;
  packageId: string | null;
  subtest: SubtestCode | null;
  drillScope: ErrorDrillScope;
  reason: MistakeReason | null;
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
  const rawScope = searchParams.get('scope');
  const drillScope: ErrorDrillScope =
    rawScope === 'scheduled' ? 'scheduled' : rawScope === 'all' ? 'all' : 'due';
  const rawReason = searchParams.get('reason');
  const reason = VALID_REASONS.find((r) => r === rawReason) ?? null;

  return {
    mode,
    source: searchParams.get('source') === 'error-bank' ? 'error-bank' : null,
    packageId: searchParams.get('packageId'),
    subtest,
    drillScope,
    reason,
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

  if (params.source === 'error-bank' || params.mode === 'error_bank') {
    const errorItems = await db.errorBank.toArray();
    return buildErrorDrillBundle(packages, errorItems, params.subtest, {
      scope: params.drillScope,
      reasonFilter: params.reason,
    });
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

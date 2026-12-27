import { db, initAndSeedDb } from '../db/database';
import {
  clearActiveSimulationDraft,
  getActiveSimulationDraft,
  resolveResumableDraft,
  type ResolvedSimulationDraft,
} from '../db/simulation-drafts';
import { resolveQuizResumeDecision } from './quiz-resume-policy';
import { buildAtomicMicroBundle } from './atomic-session-launcher';
import { buildErrorDrillBundle, type ErrorDrillScope } from './error-drill-loader';
import { resolveSectionDurationSeconds } from './quiz-timer-math';
import { applyStrictPuSplit, canSplitPuStrictly } from './strict-pu';
import { normalizePackageSubtests, normalizeSubtestCode } from './subtest-code';
import type {
  MistakeReason,
  Passage,
  QuestionPackage,
  QuizSessionRecord,
  SubtestCode,
  SubtestSection,
} from '../types/snbt';

const VALID_REASONS: readonly MistakeReason[] = ['konsep', 'teliti', 'waktu', 'jebakan'];

export interface ParsedQuizParams {
  mode: QuizSessionRecord['mode'];
  explicitMode: boolean;
  source: 'error-bank' | null;
  atomic: boolean;
  untimed: boolean;
  excludeIds: string[];
  packageId: string | null;
  subtest: SubtestCode | null;
  drillScope: ErrorDrillScope;
  reason: MistakeReason | null;
  resume: boolean;
  fresh: boolean;
  strictPu: boolean;
  explicitStrictPu: boolean;
}

export interface LoadedQuizBundle {
  pkg: QuestionPackage;
  resolvedMode: QuizSessionRecord['mode'];
  sections: SubtestSection[];
  passageMap: Map<string, Passage>;
  questionPackageMap: Record<string, string>;
  resumedDraft?: ResolvedSimulationDraft | null;
  autoResumed?: boolean;
  strictPu?: boolean;
  isAtomic?: boolean;
  isUntimed?: boolean;
}

export function isTryoutPackage(pkg: Pick<QuestionPackage, 'id' | 'title'>): boolean {
  return (
    pkg.id.startsWith('to-full195-') ||
    pkg.id.startsWith('to-half97-') ||
    /\btry\s*-?\s*out\b/i.test(pkg.title)
  );
}

export function parseQuizParams(searchParams: URLSearchParams): ParsedQuizParams {
  const rawMode = searchParams.get('mode')?.trim().toLowerCase() ?? null;
  const explicitMode = rawMode !== null && rawMode.length > 0;
  const mode: QuizSessionRecord['mode'] =
    rawMode === 'simulation' || rawMode === 'tryout' || rawMode === 'exam'
      ? 'simulation'
      : rawMode === 'error_bank'
        ? 'error_bank'
        : 'practice';
  const rawSubtest = searchParams.get('subtest');
  const subtest = normalizeSubtestCode(rawSubtest) ?? null;
  const rawScope = searchParams.get('scope');
  const drillScope: ErrorDrillScope =
    rawScope === 'scheduled' ? 'scheduled' : rawScope === 'all' ? 'all' : 'due';
  const rawReason = searchParams.get('reason');
  const reason = VALID_REASONS.find((r) => r === rawReason) ?? null;
  const atomic = searchParams.get('atomic') === '1';
  const untimed = searchParams.get('untimed') === '1' || atomic;
  const rawExclude = searchParams.get('exclude') ?? '';
  const excludeIds = rawExclude.split(',').map((s) => s.trim()).filter(Boolean);

  return {
    mode,
    explicitMode,
    source: searchParams.get('source') === 'error-bank' ? 'error-bank' : null,
    atomic,
    untimed,
    excludeIds,
    packageId: searchParams.get('packageId'),
    subtest,
    drillScope,
    reason,
    resume: searchParams.get('resume') === '1',
    fresh: searchParams.get('fresh') === '1',
    strictPu: searchParams.get('strictPu') === '1',
    explicitStrictPu: searchParams.has('strictPu'),
  };
}

export async function loadQuizBundle(
  params: ParsedQuizParams,
): Promise<LoadedQuizBundle> {
  await initAndSeedDb();
  const rawPackages = await db.packages.toArray();
  const packages = rawPackages.map(normalizePackageSubtests);
  if (packages.length === 0) {
    throw new Error('Paket soal tidak ditemukan');
  }

  if (params.atomic) {
    const errorItems = await db.errorBank.toArray();
    const atomicBundle = buildAtomicMicroBundle(packages, errorItems, {
      excludeQuestionIds: params.excludeIds,
      count: 3,
    });
    if (!atomicBundle) {
      throw new Error('Belum ada soal tersimpan untuk Misi 2 Menit. Buat atau impor paket soal dulu ya.');
    }
    return atomicBundle;
  }

  if (params.source === 'error-bank' || params.mode === 'error_bank') {
    const errorItems = await db.errorBank.toArray();
    const drill = buildErrorDrillBundle(packages, errorItems, params.subtest, {
      scope: params.drillScope,
      reasonFilter: params.reason,
    });
    return { ...drill, resolvedMode: 'error_bank' };
  }

  const matched = params.packageId
    ? packages.find((p) => p.id === params.packageId)
    : undefined;
  const pkg = matched ?? packages[0];
  const filtered = params.subtest
    ? pkg.subtests.filter((s) => normalizeSubtestCode(s.code) === params.subtest)
    : pkg.subtests;

  const rawSections: SubtestSection[] = filtered
    .filter((s) => s.questions.length > 0)
    .map((section) => ({
      ...section,
      durationSeconds: resolveSectionDurationSeconds(
        section as SubtestSection & Record<string, unknown>,
      ),
    }));

  const resolvedMode: QuizSessionRecord['mode'] =
    params.mode === 'simulation'
      ? 'simulation'
      : !params.explicitMode && !params.subtest && isTryoutPackage(pkg)
        ? 'simulation'
        : 'practice';

  let savedDraft = null;
  let effectiveStrictPu = false;
  if (resolvedMode === 'simulation') {
    const defaultStrictPu = params.explicitStrictPu
      ? params.strictPu
      : canSplitPuStrictly(rawSections);
    if (params.fresh) {
      effectiveStrictPu = Boolean(defaultStrictPu);
      await clearActiveSimulationDraft();
    } else {
      const candidate = await getActiveSimulationDraft();
      savedDraft = candidate && candidate.packageId === pkg.id ? candidate : null;
      effectiveStrictPu = Boolean(savedDraft?.strictPu ?? defaultStrictPu);
    }
  }

  const sections =
    resolvedMode === 'simulation'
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
  let autoResumed = false;
  if (resolvedMode === 'simulation' && !params.fresh && savedDraft) {
    const valid = resolveResumableDraft(savedDraft, pkg, sections);
    const decision = resolveQuizResumeDecision({
      fresh: params.fresh,
      resume: params.resume,
      hasMatchingDraft: Boolean(valid),
    });
    if (valid && decision !== 'fresh') {
      resumedDraft = valid;
      autoResumed = decision === 'auto_resume';
    }
  }

  return {
    pkg,
    resolvedMode,
    sections,
    passageMap,
    questionPackageMap,
    resumedDraft,
    autoResumed,
    strictPu: effectiveStrictPu,
    isUntimed: resolvedMode !== 'simulation' && params.untimed,
  };
}

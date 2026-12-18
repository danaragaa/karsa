import type { Passage, Question, QuestionPackage, SubtestCode } from '../types/snbt';
import type { TryoutSlot, TryoutWorkspaceRecord } from '../types/tryout.ts';
import { normalizePackageSubtests, normalizeSubtestCode } from './subtest-code.ts';
export { compileTryoutPackage, type CompileTryoutResult } from './tryout-compiler.ts';

export interface PooledQuestionItem {
  sourcePackageId: string;
  question: Question;
  passage?: Passage;
}

export function normalizePromptKey(subtest: SubtestCode, prompt: string): string {
  return `${subtest}::${prompt.trim().toLowerCase().replace(/\s+/g, ' ')}`;
}

function cleanId(raw: string): string {
  const cleaned = raw.replace(/[^a-z0-9_-]/gi, '').toLowerCase();
  return cleaned || 'x';
}

export function collectLocalQuestionPool(
  packages: QuestionPackage[],
): Record<SubtestCode, PooledQuestionItem[]> {
  const pool: Record<SubtestCode, PooledQuestionItem[]> = {
    PU: [],
    PPU: [],
    PBM: [],
    PK: [],
    LIP: [],
    LBE: [],
    PM: [],
  };
  const seenPrompts = new Set<string>();

  for (const rawPkg of packages) {
    const pkg = normalizePackageSubtests(rawPkg);
    const passageMap = new Map(pkg.passages.map((p) => [p.id, p]));
    for (const section of pkg.subtests) {
      for (const question of section.questions) {
        if (question.subtest !== section.code) continue;
        let passage: Passage | undefined;
        if (question.passageId) {
          passage = passageMap.get(question.passageId);
          if (!passage) continue;
        }
        const key = normalizePromptKey(question.subtest, question.prompt);
        if (seenPrompts.has(key)) continue;
        seenPrompts.add(key);
        pool[question.subtest]?.push({
          sourcePackageId: pkg.id,
          question,
          passage,
        });
      }
    }
  }

  return pool;
}

function shuffleItems<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function classifyPuBlockRank(topic?: string): number {
  const lower = (topic ?? '').toLowerCase();
  if (/induktif/.test(lower)) return 0;
  if (/deduktif|silogisme|kontraposisi/.test(lower)) return 1;
  if (/kuantitatif|pola\s+bilangan|deret/.test(lower)) return 2;
  return 3;
}

function orderPuCandidates(items: PooledQuestionItem[]): PooledQuestionItem[] {
  const multiPkg = new Set(items.map((item) => item.sourcePackageId)).size > 1;
  const ranks = items.map((item) => classifyPuBlockRank(item.question.topic));
  const explicitRanks = new Set(ranks.filter((r) => r < 3));
  if (!multiPkg || explicitRanks.size <= 1) return [...items];

  return items
    .map((item, idx) => ({ item, idx, rank: ranks[idx] }))
    .sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.idx - b.idx))
    .map((entry) => entry.item);
}

function appendQuestionToSlotState(
  state: {
    questions: Question[];
    passages: Passage[];
    promptKeys: Set<string>;
    questionIds: Set<string>;
    passageById: Map<string, Passage>;
  },
  params: { question: Question; sourcePassage?: Passage; subtest: SubtestCode; idPrefix: string },
): boolean {
  const { question, sourcePassage, subtest, idPrefix } = params;
  const promptKey = normalizePromptKey(subtest, question.prompt);
  if (state.promptKeys.has(promptKey)) return false;

  let mappedPassageId: string | undefined;
  if (question.passageId) {
    if (!sourcePassage) return false;
    mappedPassageId = `${idPrefix}--${cleanId(question.passageId)}`;
    if (!state.passageById.has(mappedPassageId)) {
      const clonedPassage: Passage = { ...sourcePassage, id: mappedPassageId };
      state.passageById.set(mappedPassageId, clonedPassage);
      state.passages.push(clonedPassage);
    }
  }

  let mappedQuestionId = `${idPrefix}--${cleanId(question.id)}`;
  let suffix = 2;
  while (state.questionIds.has(mappedQuestionId)) {
    mappedQuestionId = `${idPrefix}--${cleanId(question.id)}-${suffix}`;
    suffix += 1;
  }

  state.promptKeys.add(promptKey);
  state.questionIds.add(mappedQuestionId);
  state.questions.push({
    ...question,
    subtest,
    id: mappedQuestionId,
    ...(mappedPassageId ? { passageId: mappedPassageId } : { passageId: undefined }),
  });
  return true;
}

function createSlotMergeState(slot: TryoutSlot, slotCode: SubtestCode) {
  return {
    questions: [...slot.questions],
    passages: [...slot.passages],
    promptKeys: new Set(slot.questions.map((q) => normalizePromptKey(slotCode, q.prompt))),
    questionIds: new Set(slot.questions.map((q) => q.id)),
    passageById: new Map(slot.passages.map((p) => [p.id, p])),
  };
}

export function autoFillWorkspaceFromPool(
  workspace: TryoutWorkspaceRecord,
  packages: QuestionPackage[],
  rng: () => number = Math.random,
): { workspace: TryoutWorkspaceRecord; addedTotal: number; puMixedSources: boolean } {
  const pool = collectLocalQuestionPool(packages);
  let addedTotal = 0;
  let puMixedSources = false;

  const nextSlots: TryoutSlot[] = workspace.slots.map((slot) => {
    const slotCode = normalizeSubtestCode(slot.subtest) ?? slot.subtest;
    if (slot.targetCount - slot.questions.length <= 0) return slot;

    const state = createSlotMergeState(slot, slotCode);
    const candidates =
      slotCode === 'PU' ? orderPuCandidates(pool.PU) : shuffleItems(pool[slotCode] ?? [], rng);
    const puSourcesUsed = new Set<string>();
    for (const item of candidates) {
      if (state.questions.length >= slot.targetCount) break;
      const added = appendQuestionToSlotState(state, {
        question: item.question,
        sourcePassage: item.passage,
        subtest: slotCode,
        idPrefix: `src-${cleanId(item.sourcePackageId)}`,
      });
      if (!added) continue;
      if (slotCode === 'PU') puSourcesUsed.add(item.sourcePackageId);
      addedTotal += 1;
    }

    if (slotCode === 'PU' && (puSourcesUsed.size > 1 || (slot.questions.length > 0 && puSourcesUsed.size >= 1))) {
      puMixedSources = true;
    }

    return { ...slot, subtest: slotCode, questions: state.questions, passages: state.passages };
  });

  return {
    workspace: { ...workspace, slots: nextSlots, updatedAt: new Date().toISOString() },
    addedTotal,
    puMixedSources,
  };
}

export function appendBatchToSlot(
  workspace: TryoutWorkspaceRecord,
  subtest: SubtestCode,
  incomingQuestions: Question[],
  incomingPassages: Passage[],
  batchTag: string,
): { workspace: TryoutWorkspaceRecord; addedCount: number } {
  const targetSubtest = normalizeSubtestCode(subtest) ?? subtest;
  const incomingPassageMap = new Map(incomingPassages.map((p) => [p.id, p]));
  const tag = cleanId(batchTag);
  let addedCount = 0;

  const nextSlots: TryoutSlot[] = workspace.slots.map((slot) => {
    const slotCode = normalizeSubtestCode(slot.subtest) ?? slot.subtest;
    if (slotCode !== targetSubtest || slot.questions.length >= slot.targetCount) return slot;

    const state = createSlotMergeState(slot, slotCode);
    for (const q of incomingQuestions) {
      if (state.questions.length >= slot.targetCount) break;
      if ((normalizeSubtestCode(q.subtest) ?? q.subtest) !== targetSubtest) continue;
      const sourcePassage = q.passageId ? incomingPassageMap.get(q.passageId) : undefined;
      if (appendQuestionToSlotState(state, { question: q, sourcePassage, subtest: targetSubtest, idPrefix: `batch-${tag}` })) {
        addedCount += 1;
      }
    }

    return { ...slot, subtest: slotCode, questions: state.questions, passages: state.passages };
  });

  return {
    workspace: { ...workspace, slots: nextSlots, updatedAt: new Date().toISOString() },
    addedCount,
  };
}

export function clearSlotInWorkspace(
  workspace: TryoutWorkspaceRecord,
  subtest: SubtestCode,
): TryoutWorkspaceRecord {
  const target = normalizeSubtestCode(subtest) ?? subtest;
  return {
    ...workspace,
    slots: workspace.slots.map((slot) =>
      (normalizeSubtestCode(slot.subtest) ?? slot.subtest) === target
        ? { ...slot, subtest: target, questions: [], passages: [] }
        : slot,
    ),
    updatedAt: new Date().toISOString(),
  };
}

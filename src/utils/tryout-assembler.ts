import type { Passage, Question, QuestionPackage, SubtestCode } from '../types/snbt';
import type { TryoutSlot, TryoutWorkspaceRecord } from '../types/tryout.ts';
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
    LBI: [],
    LBE: [],
    PM: [],
  };
  const seenPrompts = new Set<string>();

  for (const pkg of packages) {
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
        pool[question.subtest].push({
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

export function autoFillWorkspaceFromPool(
  workspace: TryoutWorkspaceRecord,
  packages: QuestionPackage[],
  rng: () => number = Math.random,
): { workspace: TryoutWorkspaceRecord; addedTotal: number } {
  const pool = collectLocalQuestionPool(packages);
  let addedTotal = 0;

  const nextSlots: TryoutSlot[] = workspace.slots.map((slot) => {
    const remaining = slot.targetCount - slot.questions.length;
    if (remaining <= 0) return slot;

    const existingPromptKeys = new Set(
      slot.questions.map((q) => normalizePromptKey(slot.subtest, q.prompt)),
    );
    const existingQuestionIds = new Set(slot.questions.map((q) => q.id));
    const passageById = new Map(slot.passages.map((p) => [p.id, p]));
    const nextQuestions = [...slot.questions];
    const nextPassages = [...slot.passages];

    const candidates = shuffleItems(pool[slot.subtest], rng);
    for (const item of candidates) {
      if (nextQuestions.length >= slot.targetCount) break;
      const promptKey = normalizePromptKey(slot.subtest, item.question.prompt);
      if (existingPromptKeys.has(promptKey)) continue;

      let mappedPassageId: string | undefined;
      if (item.passage && item.question.passageId) {
        mappedPassageId = `src-${cleanId(item.sourcePackageId)}--${cleanId(item.question.passageId)}`;
        if (!passageById.has(mappedPassageId)) {
          const clonedPassage: Passage = { ...item.passage, id: mappedPassageId };
          passageById.set(mappedPassageId, clonedPassage);
          nextPassages.push(clonedPassage);
        }
      }

      let mappedQuestionId = `src-${cleanId(item.sourcePackageId)}--${cleanId(item.question.id)}`;
      let suffix = 2;
      while (existingQuestionIds.has(mappedQuestionId)) {
        mappedQuestionId = `src-${cleanId(item.sourcePackageId)}--${cleanId(item.question.id)}-${suffix}`;
        suffix += 1;
      }

      const clonedQuestion: Question = {
        ...item.question,
        id: mappedQuestionId,
        ...(mappedPassageId ? { passageId: mappedPassageId } : { passageId: undefined }),
      };

      existingPromptKeys.add(promptKey);
      existingQuestionIds.add(mappedQuestionId);
      nextQuestions.push(clonedQuestion);
      addedTotal += 1;
    }

    return { ...slot, questions: nextQuestions, passages: nextPassages };
  });

  return {
    workspace: { ...workspace, slots: nextSlots, updatedAt: new Date().toISOString() },
    addedTotal,
  };
}

export function appendBatchToSlot(
  workspace: TryoutWorkspaceRecord,
  subtest: SubtestCode,
  incomingQuestions: Question[],
  incomingPassages: Passage[],
  batchTag: string,
): { workspace: TryoutWorkspaceRecord; addedCount: number } {
  const incomingPassageMap = new Map(incomingPassages.map((p) => [p.id, p]));
  const tag = cleanId(batchTag);
  let addedCount = 0;

  const nextSlots: TryoutSlot[] = workspace.slots.map((slot) => {
    if (slot.subtest !== subtest) return slot;
    if (slot.questions.length >= slot.targetCount) return slot;

    const existingPromptKeys = new Set(
      slot.questions.map((q) => normalizePromptKey(slot.subtest, q.prompt)),
    );
    const existingQuestionIds = new Set(slot.questions.map((q) => q.id));
    const passageById = new Map(slot.passages.map((p) => [p.id, p]));
    const nextQuestions = [...slot.questions];
    const nextPassages = [...slot.passages];

    for (const q of incomingQuestions) {
      if (nextQuestions.length >= slot.targetCount) break;
      if (q.subtest !== subtest) continue;

      const promptKey = normalizePromptKey(subtest, q.prompt);
      if (existingPromptKeys.has(promptKey)) continue;

      let mappedPassageId: string | undefined;
      if (q.passageId) {
        const sourcePassage = incomingPassageMap.get(q.passageId);
        if (!sourcePassage) continue;
        mappedPassageId = `batch-${tag}--${cleanId(q.passageId)}`;
        if (!passageById.has(mappedPassageId)) {
          const clonedPassage: Passage = { ...sourcePassage, id: mappedPassageId };
          passageById.set(mappedPassageId, clonedPassage);
          nextPassages.push(clonedPassage);
        }
      }

      let mappedQuestionId = `batch-${tag}--${cleanId(q.id)}`;
      let suffix = 2;
      while (existingQuestionIds.has(mappedQuestionId)) {
        mappedQuestionId = `batch-${tag}--${cleanId(q.id)}-${suffix}`;
        suffix += 1;
      }

      const clonedQuestion: Question = {
        ...q,
        id: mappedQuestionId,
        ...(mappedPassageId ? { passageId: mappedPassageId } : { passageId: undefined }),
      };

      existingPromptKeys.add(promptKey);
      existingQuestionIds.add(mappedQuestionId);
      nextQuestions.push(clonedQuestion);
      addedCount += 1;
    }

    return { ...slot, questions: nextQuestions, passages: nextPassages };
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
  return {
    ...workspace,
    slots: workspace.slots.map((slot) =>
      slot.subtest === subtest ? { ...slot, questions: [], passages: [] } : slot,
    ),
    updatedAt: new Date().toISOString(),
  };
}

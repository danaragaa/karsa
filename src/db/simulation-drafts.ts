import type { QuestionPackage, SubtestSection } from '../types/snbt';
import {
  ACTIVE_SIMULATION_DRAFT_ID,
  type SimulationDraftRecord,
} from '../types/tryout.ts';
import { db } from './database.ts';

export interface DraftStoreLike {
  get(key: string): Promise<SimulationDraftRecord | undefined>;
  put(item: SimulationDraftRecord): Promise<unknown>;
  delete(key: string): Promise<unknown>;
}

export interface ResolvedSimulationDraft {
  draft: SimulationDraftRecord;
  subtestIndex: number;
  questionIndex: number;
  remainingSeconds: number;
  sectionKey: string;
}

export async function getActiveSimulationDraft(
  store: DraftStoreLike = db.activeDrafts,
): Promise<SimulationDraftRecord | null> {
  const found = await store.get(ACTIVE_SIMULATION_DRAFT_ID);
  return found ?? null;
}

export async function saveSimulationDraft(
  draft: Omit<SimulationDraftRecord, 'id' | 'updatedAt'> & {
    id?: string;
    updatedAt?: string;
  },
  store: DraftStoreLike = db.activeDrafts,
): Promise<SimulationDraftRecord> {
  const record: SimulationDraftRecord = {
    ...draft,
    id: ACTIVE_SIMULATION_DRAFT_ID,
    updatedAt: draft.updatedAt ?? new Date().toISOString(),
  };
  await store.put(record);
  return record;
}

export async function clearActiveSimulationDraft(
  store: DraftStoreLike = db.activeDrafts,
): Promise<void> {
  await store.delete(ACTIVE_SIMULATION_DRAFT_ID);
}

export function resolveResumableDraft(
  draft: SimulationDraftRecord | null,
  pkg: QuestionPackage,
  sections: SubtestSection[],
): ResolvedSimulationDraft | null {
  if (!draft || draft.packageId !== pkg.id || sections.length === 0) {
    return null;
  }
  if (
    !Number.isInteger(draft.subtestIndex) ||
    draft.subtestIndex < 0 ||
    draft.subtestIndex >= sections.length
  ) {
    return null;
  }

  const targetSection = sections[draft.subtestIndex];
  if (!targetSection || targetSection.questions.length === 0) {
    return null;
  }

  const maxQuestionIdx = targetSection.questions.length - 1;
  const rawQuestionIdx = Number.isInteger(draft.questionIndex) ? draft.questionIndex : 0;
  const questionIndex = Math.min(maxQuestionIdx, Math.max(0, rawQuestionIdx));

  const maxDuration = Math.max(1, Math.round(targetSection.durationSeconds));
  const rawRemaining = Number.isFinite(draft.remainingSeconds)
    ? Math.round(draft.remainingSeconds)
    : maxDuration;
  const remainingSeconds = Math.min(maxDuration, Math.max(1, rawRemaining));

  return {
    draft,
    subtestIndex: draft.subtestIndex,
    questionIndex,
    remainingSeconds,
    sectionKey: `${targetSection.code}-${draft.subtestIndex}`,
  };
}

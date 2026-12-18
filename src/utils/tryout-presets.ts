import type { SubtestCode } from '../types/snbt';
import {
  ACTIVE_TRYOUT_WORKSPACE_ID,
  type PuSubBlockFocus,
  type TryoutDifficulty,
  type TryoutPresetId,
  type TryoutSlot,
  type TryoutWorkspaceRecord,
} from '../types/tryout.ts';
import { normalizeSubtestCode } from './subtest-code.ts';

export interface TryoutSlotSpec {
  subtest: SubtestCode;
  name: string;
  targetCount: number;
  durationSeconds: number;
}

export interface TryoutPresetSpec {
  id: TryoutPresetId;
  label: string;
  shortLabel: string;
  description: string;
  totalQuestions: number;
  totalDurationSeconds: number;
  slots: TryoutSlotSpec[];
}

export const TRYOUT_PRESETS: Record<TryoutPresetId, TryoutPresetSpec> = {
  full_195: {
    id: 'full_195',
    label: 'Try Out Penuh SNBT 2027 (195 Menit)',
    shortLabel: 'Full 195m · 160',
    description: '7 subtes SNPMB 2027 · 160 soal · 195 menit (estimasi per subtes acuan 2026)',
    totalQuestions: 160,
    totalDurationSeconds: 11700,
    slots: [
      { subtest: 'PU', name: 'Penalaran Umum', targetCount: 30, durationSeconds: 1800 },
      { subtest: 'PPU', name: 'Pengetahuan & Pemahaman Umum', targetCount: 20, durationSeconds: 900 },
      { subtest: 'PBM', name: 'Pemahaman Bacaan & Menulis', targetCount: 20, durationSeconds: 1500 },
      { subtest: 'PK', name: 'Pengetahuan Kuantitatif', targetCount: 20, durationSeconds: 1200 },
      { subtest: 'LIP', name: 'Literasi Ilmu Pengetahuan', targetCount: 30, durationSeconds: 2550 },
      { subtest: 'LBE', name: 'Literasi Bahasa Inggris', targetCount: 20, durationSeconds: 1200 },
      { subtest: 'PM', name: 'Penalaran Matematika', targetCount: 20, durationSeconds: 2550 },
    ],
  },
  half_97: {
    id: 'half_97',
    label: 'Mini Try Out SNBT 2027 (97,5 Menit)',
    shortLabel: 'Mini 97,5m · 80',
    description: '7 subtes proporsional · 80 soal · 97,5 menit (estimasi per subtes acuan 2026)',
    totalQuestions: 80,
    totalDurationSeconds: 5850,
    slots: [
      { subtest: 'PU', name: 'Penalaran Umum', targetCount: 15, durationSeconds: 900 },
      { subtest: 'PPU', name: 'Pengetahuan & Pemahaman Umum', targetCount: 10, durationSeconds: 450 },
      { subtest: 'PBM', name: 'Pemahaman Bacaan & Menulis', targetCount: 10, durationSeconds: 750 },
      { subtest: 'PK', name: 'Pengetahuan Kuantitatif', targetCount: 10, durationSeconds: 600 },
      { subtest: 'LIP', name: 'Literasi Ilmu Pengetahuan', targetCount: 15, durationSeconds: 1275 },
      { subtest: 'LBE', name: 'Literasi Bahasa Inggris', targetCount: 10, durationSeconds: 600 },
      { subtest: 'PM', name: 'Penalaran Matematika', targetCount: 10, durationSeconds: 1275 },
    ],
  },
};

export function createEmptyWorkspace(
  preset: TryoutPresetId = 'full_195',
  difficulty: TryoutDifficulty = 'utbk',
): TryoutWorkspaceRecord {
  const spec = TRYOUT_PRESETS[preset];
  const now = new Date().toISOString();
  return {
    id: ACTIVE_TRYOUT_WORKSPACE_ID,
    title: preset === 'full_195' ? 'Try Out SNBT 195 Menit' : 'Mini Try Out SNBT 97,5 Menit',
    preset,
    difficulty,
    strictPu: true,
    slots: spec.slots.map((slotSpec) => ({
      subtest: slotSpec.subtest,
      name: slotSpec.name,
      targetCount: slotSpec.targetCount,
      durationSeconds: slotSpec.durationSeconds,
      questions: [],
      passages: [],
    })),
    updatedAt: now,
  };
}

export function applyPresetToWorkspace(
  workspace: TryoutWorkspaceRecord,
  nextPreset: TryoutPresetId,
): TryoutWorkspaceRecord {
  const spec = TRYOUT_PRESETS[nextPreset];
  const existingMap = new Map(
    workspace.slots.map((slot) => [normalizeSubtestCode(slot.subtest) ?? slot.subtest, slot]),
  );

  const nextSlots: TryoutSlot[] = spec.slots.map((slotSpec) => {
    const prev = existingMap.get(slotSpec.subtest);
    if (!prev) {
      return {
        subtest: slotSpec.subtest,
        name: slotSpec.name,
        targetCount: slotSpec.targetCount,
        durationSeconds: slotSpec.durationSeconds,
        questions: [],
        passages: [],
      };
    }

    const trimmedQuestions = prev.questions.slice(0, slotSpec.targetCount);
    const usedPassageIds = new Set(
      trimmedQuestions
        .map((q) => q.passageId)
        .filter((pid): pid is string => Boolean(pid)),
    );
    const prunedPassages = prev.passages.filter((p) => usedPassageIds.has(p.id));

    return {
      subtest: slotSpec.subtest,
      name: slotSpec.name,
      targetCount: slotSpec.targetCount,
      durationSeconds: slotSpec.durationSeconds,
      questions: trimmedQuestions,
      passages: prunedPassages,
    };
  });

  const isDefaultTitle =
    workspace.title === 'Try Out SNBT 195 Menit' ||
    workspace.title === 'Mini Try Out SNBT 97,5 Menit';

  return {
    ...workspace,
    title: isDefaultTitle
      ? nextPreset === 'full_195'
        ? 'Try Out SNBT 195 Menit'
        : 'Mini Try Out SNBT 97,5 Menit'
      : workspace.title,
    preset: nextPreset,
    slots: nextSlots,
    updatedAt: new Date().toISOString(),
  };
}

export type SlotBatchSizeMode = 'safe_10' | 'full_remaining';

export interface NextSlotBatchPlan {
  count: number;
  subBlockFocus?: string;
}

function buildPuFullRemainingFocus(targetCount: number, filled: number): string {
  const blockSize = Math.max(1, Math.floor(targetCount / 3));
  const needInduktif = Math.max(0, blockSize - filled);
  const needDeduktif = Math.max(0, blockSize * 2 - Math.max(filled, blockSize));
  const needKuantitatif = Math.max(0, targetCount - Math.max(filled, blockSize * 2));

  const candidates: { count: number; label: PuSubBlockFocus }[] = [
    { count: needInduktif, label: 'Penalaran Induktif' },
    { count: needDeduktif, label: 'Penalaran Deduktif' },
    { count: needKuantitatif, label: 'Penalaran Kuantitatif' },
  ];
  const parts = candidates.filter((p) => p.count > 0);

  if (parts.length === 1) return parts[0].label;
  if (parts.length === 2) {
    return `Wajib berurutan: ${parts[0].count} soal ${parts[0].label}, dilanjutkan ${parts[1].count} soal ${parts[1].label}`;
  }
  return `Wajib berurutan: ${parts[0].count} soal ${parts[0].label}, dilanjutkan ${parts[1].count} soal ${parts[1].label}, lalu ${parts[2].count} soal ${parts[2].label}`;
}

export function computeNextSlotBatch(
  slot: TryoutSlot,
  mode: SlotBatchSizeMode = 'safe_10',
): NextSlotBatchPlan | null {
  const filled = slot.questions.length;
  const remaining = slot.targetCount - filled;
  if (remaining <= 0) return null;

  if (mode === 'full_remaining') {
    if (slot.subtest === 'PU') {
      return {
        count: remaining,
        subBlockFocus: buildPuFullRemainingFocus(slot.targetCount, filled),
      };
    }
    return { count: remaining };
  }

  if (slot.subtest === 'PU') {
    const blockSize = Math.max(1, Math.floor(slot.targetCount / 3));
    if (filled < blockSize) {
      return {
        count: Math.min(10, blockSize - filled),
        subBlockFocus: 'Penalaran Induktif',
      };
    }
    if (filled < blockSize * 2) {
      return {
        count: Math.min(10, blockSize * 2 - filled),
        subBlockFocus: 'Penalaran Deduktif',
      };
    }
    return {
      count: Math.min(10, remaining),
      subBlockFocus: 'Penalaran Kuantitatif',
    };
  }

  return { count: Math.min(10, remaining) };
}

export function calculateSlotCompiledDuration(slot: TryoutSlot, questionCount?: number): number {
  const count = questionCount ?? Math.min(slot.questions.length, slot.targetCount);
  if (count <= 0) return 0;
  if (count >= slot.targetCount) return slot.durationSeconds;
  return Math.max(1, Math.round((slot.durationSeconds * count) / Math.max(1, slot.targetCount)));
}

export function getWorkspaceProgress(workspace: TryoutWorkspaceRecord) {
  const filledQuestions = workspace.slots.reduce((sum, s) => sum + s.questions.length, 0);
  const targetQuestions = workspace.slots.reduce((sum, s) => sum + s.targetCount, 0);
  const totalDurationSeconds = workspace.slots.reduce((sum, s) => sum + s.durationSeconds, 0);
  const activeDurationSeconds = workspace.slots.reduce(
    (sum, s) => sum + calculateSlotCompiledDuration(s),
    0,
  );
  const missingSlots = workspace.slots.filter((s) => s.questions.length < s.targetCount);
  return {
    filledQuestions,
    targetQuestions,
    totalDurationSeconds,
    activeDurationSeconds,
    missingSlots,
    isPartialReady: filledQuestions > 0 && missingSlots.length > 0,
    isComplete: targetQuestions > 0 && missingSlots.length === 0,
  };
}

import { useEffect, useRef, useState } from 'react';
import type { AiProviderProfile } from '../utils/ai/ai-types';
import { hasProviderAccess } from '../utils/ai/ai-presets';
import { saveTryoutWorkspace } from '../db/tryout-workspaces';
import type { SubtestCode } from '../types/snbt';
import type { TryoutDifficulty, TryoutSlot, TryoutWorkspaceRecord } from '../types/tryout';
import { generateAiPackage } from '../utils/gemini-client';
import { buildSnbtGeneratorPrompt, createSeedSuffix, type GeneratorConfig } from '../utils/snbt-blueprint';
import { appendBatchToSlot } from '../utils/tryout-assembler';
import { computeNextSlotBatch, getWorkspaceProgress } from '../utils/tryout-presets';

export interface TryoutApiError {
  subtest: SubtestCode;
  message: string;
}

function buildBatchConfig(
  slot: TryoutSlot,
  difficulty: TryoutDifficulty,
  count: number,
  seed: string,
  subBlockFocus?: string,
): GeneratorConfig {
  return {
    sourceType: 'text',
    topicId: '',
    customNotes: '',
    youtubeUrl: '',
    sourceText: `Susun batch soal autentik UTBK-SNBT 2027 subtes ${slot.subtest} (${slot.name})${
      subBlockFocus ? ` dengan fokus khusus pada ${subBlockFocus}` : ''
    }.`,
    subtests: [slot.subtest],
    questionCount: count,
    difficulty,
    includeMixedTypes: true,
    randomizeAngle: true,
    seedSuffix: seed,
    subBlockFocus,
  };
}

interface UseTryoutBuilderQueueParams {
  workspace: TryoutWorkspaceRecord | null;
  profile: AiProviderProfile;
  onWorkspaceChange: (ws: TryoutWorkspaceRecord) => void;
  onNotice: (msg: string) => void;
  onRequireApiKey: () => void;
}

export function useTryoutBuilderQueue({
  workspace,
  profile,
  onWorkspaceChange,
  onNotice,
  onRequireApiKey,
}: UseTryoutBuilderQueueParams) {
  const [busySlot, setBusySlot] = useState<SubtestCode | null>(null);
  const [queueRunning, setQueueRunning] = useState(false);
  const [queueStatus, setQueueStatus] = useState<string | null>(null);
  const [failedSlots, setFailedSlots] = useState<TryoutApiError[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => { abortRef.current?.abort(); }, []);

  const upsertFailedSlot = (subtest: SubtestCode, message: string) => {
    setFailedSlots((prev) => [...prev.filter((e) => e.subtest !== subtest), { subtest, message }]);
  };

  const clearFailedSlot = (subtest?: SubtestCode) => {
    setFailedSlots((prev) => (subtest ? prev.filter((e) => e.subtest !== subtest) : []));
  };

  const runBatchForSlot = async (
    currentWs: TryoutWorkspaceRecord,
    slot: TryoutSlot,
    signal: AbortSignal,
  ): Promise<
    | { ok: true; nextWs: TryoutWorkspaceRecord; addedCount: number }
    | { ok: false; message: string; aborted?: boolean }
  > => {
    const plan = computeNextSlotBatch(slot);
    if (!plan) return { ok: true, nextWs: currentWs, addedCount: 0 };

    const seed = createSeedSuffix();
    const cfg = buildBatchConfig(slot, currentWs.difficulty, plan.count, seed, plan.subBlockFocus);
    const outcome = await generateAiPackage({
      profile,
      config: cfg,
      prompt: buildSnbtGeneratorPrompt(cfg),
      attachment: null,
      signal,
    });
    if (!outcome.ok) {
      return { ok: false, message: outcome.message, aborted: outcome.code === 'ABORTED' };
    }

    const incomingQuestions = outcome.data.pkg.subtests.flatMap((s) => s.questions);
    const { workspace: mergedWs, addedCount } = appendBatchToSlot(
      currentWs,
      slot.subtest,
      incomingQuestions,
      outcome.data.pkg.passages,
      seed,
    );
    if (addedCount === 0) {
      return {
        ok: false,
        message: `Respons AI untuk ${slot.subtest} tidak menghasilkan soal baru yang unik (0 soal ditambahkan).`,
      };
    }

    const saved = await saveTryoutWorkspace(mergedWs);
    onWorkspaceChange(saved);
    return { ok: true, nextWs: saved, addedCount };
  };

  const generateSingleSlot = async (subtest: SubtestCode) => {
    if (!workspace) return;
    if (!hasProviderAccess(profile)) { onRequireApiKey(); return; }
    const slot = workspace.slots.find((s) => s.subtest === subtest);
    if (!slot || !computeNextSlotBatch(slot)) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    clearFailedSlot(subtest);
    setBusySlot(subtest);

    try {
      const res = await runBatchForSlot(workspace, slot, controller.signal);
      if (res.ok) {
        onNotice(`+${res.addedCount} soal ${subtest} berhasil ditambahkan.`);
      } else if (!res.aborted) {
        upsertFailedSlot(subtest, res.message);
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setBusySlot(null);
    }
  };

  const autoFillAllApi = async () => {
    if (!workspace) return;
    if (!hasProviderAccess(profile)) { onRequireApiKey(); return; }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setFailedSlots([]);
    setQueueRunning(true);

    let currentWs = workspace;
    let totalAdded = 0;
    const skippedSlots = new Set<SubtestCode>();
    let failedCount = 0;

    try {
      while (!controller.signal.aborted) {
        const targetSlot = currentWs.slots.find(
          (s) => s.questions.length < s.targetCount && !skippedSlots.has(s.subtest),
        );
        if (!targetSlot) break;
        const plan = computeNextSlotBatch(targetSlot);
        if (!plan) break;

        setBusySlot(targetSlot.subtest);
        setQueueStatus(
          `Menyusun ${targetSlot.subtest} (+${plan.count} soal${plan.subBlockFocus ? ` · ${plan.subBlockFocus}` : ''})…`,
        );
        const res = await runBatchForSlot(currentWs, targetSlot, controller.signal);
        if (!res.ok) {
          if (res.aborted) {
            onNotice(`Antrean dijeda. ${totalAdded} soal baru sudah tersimpan aman.`);
            break;
          }
          failedCount += 1;
          skippedSlots.add(targetSlot.subtest);
          upsertFailedSlot(targetSlot.subtest, res.message);
          continue;
        }
        clearFailedSlot(targetSlot.subtest);
        currentWs = res.nextWs;
        totalAdded += res.addedCount;
      }

      if (!controller.signal.aborted) {
        if (failedCount > 0) {
          onNotice(
            `Antrean selesai: +${totalAdded} soal tersimpan, ${failedCount} subtes gagal (bisa coba lagi satu per satu).`,
          );
        } else if (getWorkspaceProgress(currentWs).isComplete) {
          onNotice(`Semua bagian lengkap! +${totalAdded} soal baru siap dimulai.`);
        }
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setBusySlot(null);
      setQueueRunning(false);
      setQueueStatus(null);
    }
  };

  return {
    busySlot,
    queueRunning,
    queueStatus,
    failedSlots,
    clearFailedSlot,
    stopQueue: () => abortRef.current?.abort(),
    generateSingleSlot,
    autoFillAllApi,
  };
}

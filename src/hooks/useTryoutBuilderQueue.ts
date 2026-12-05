import { useEffect, useRef, useState } from 'react';
import type { AiSettings } from '../db/ai-settings';
import { saveTryoutWorkspace } from '../db/tryout-workspaces';
import type { SubtestCode } from '../types/snbt';
import type { TryoutDifficulty, TryoutSlot, TryoutWorkspaceRecord } from '../types/tryout';
import { generatePackageWithGemini } from '../utils/gemini-client';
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
    sourceText: `Susun batch soal autentik UTBK-SNBT subtes ${slot.subtest} (${slot.name})${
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
  aiSettings: AiSettings;
  onWorkspaceChange: (ws: TryoutWorkspaceRecord) => void;
  onNotice: (msg: string) => void;
  onRequireApiKey: () => void;
}

export function useTryoutBuilderQueue({
  workspace,
  aiSettings,
  onWorkspaceChange,
  onNotice,
  onRequireApiKey,
}: UseTryoutBuilderQueueParams) {
  const [busySlot, setBusySlot] = useState<SubtestCode | null>(null);
  const [queueRunning, setQueueRunning] = useState(false);
  const [queueStatus, setQueueStatus] = useState<string | null>(null);
  const [apiError, setApiError] = useState<TryoutApiError | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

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
    const outcome = await generatePackageWithGemini({
      apiKey: aiSettings.apiKey,
      modelId: aiSettings.modelId,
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
    if (!aiSettings.apiKey.trim()) {
      onRequireApiKey();
      return;
    }
    const slot = workspace.slots.find((s) => s.subtest === subtest);
    if (!slot || !computeNextSlotBatch(slot)) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setApiError(null);
    setBusySlot(subtest);

    try {
      const res = await runBatchForSlot(workspace, slot, controller.signal);
      if (res.ok) {
        onNotice(`+${res.addedCount} soal ${subtest} berhasil ditambahkan.`);
      } else if (!res.aborted) {
        setApiError({ subtest, message: res.message });
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setBusySlot(null);
    }
  };

  const autoFillAllApi = async () => {
    if (!workspace) return;
    if (!aiSettings.apiKey.trim()) {
      onRequireApiKey();
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setApiError(null);
    setQueueRunning(true);

    let currentWs = workspace;
    let totalAdded = 0;
    try {
      while (!controller.signal.aborted) {
        const targetSlot = currentWs.slots.find((s) => s.questions.length < s.targetCount);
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
          } else {
            setApiError({ subtest: targetSlot.subtest, message: res.message });
          }
          break;
        }
        currentWs = res.nextWs;
        totalAdded += res.addedCount;
      }

      if (!controller.signal.aborted && getWorkspaceProgress(currentWs).isComplete) {
        onNotice(`Semua slot penuh! Total +${totalAdded} soal baru siap difinalisasi.`);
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
    apiError,
    clearApiError: () => setApiError(null),
    stopQueue: () => abortRef.current?.abort(),
    generateSingleSlot,
    autoFillAllApi,
  };
}

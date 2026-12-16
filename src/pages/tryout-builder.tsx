import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ClipboardPaste, Play, Settings } from 'lucide-react';
import { AppTopBar } from '../components/clay/AppTopBar';
import { Snackbar } from '../components/clay/Snackbar';
import { AiSettingsModal } from '../components/generate/AiSettingsModal';
import { BatchImportModal } from '../components/tryout/BatchImportModal';
import { TryoutHeaderControls } from '../components/tryout/TryoutHeaderControls';
import { TryoutSlotCard } from '../components/tryout/TryoutSlotCard';
import { TryoutSummaryCard } from '../components/tryout/TryoutSummaryCard';
import { DEFAULT_GEMINI_PROFILE } from '../utils/ai/ai-presets';
import { useActiveAiProfile } from '../hooks/useActiveAiProfile';
import { db, initAndSeedDb, upsertPackageSafely } from '../db/database';
import { getActiveWorkspace, resetTryoutWorkspace, saveTryoutWorkspace } from '../db/tryout-workspaces';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import { useTryoutBuilderQueue } from '../hooks/useTryoutBuilderQueue';
import type { Passage, Question, QuestionPackage, SubtestCode } from '../types/snbt';
import type { TryoutDifficulty, TryoutPresetId, TryoutWorkspaceRecord } from '../types/tryout';
import { createSeedSuffix } from '../utils/snbt-blueprint';
import { appendBatchToSlot, autoFillWorkspaceFromPool, clearSlotInWorkspace, compileTryoutPackage } from '../utils/tryout-assembler';
import { applyPresetToWorkspace, getWorkspaceProgress } from '../utils/tryout-presets';

export default function TryoutBuilderPage() {
  const navigate = useNavigate();
  const [workspace, setWorkspace] = useState<TryoutWorkspaceRecord | null>(null);
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const { profile: activeProfile, loadError } = useActiveAiProfile();
  const profile = activeProfile ?? DEFAULT_GEMINI_PROFILE;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [manualSlotCode, setManualSlotCode] = useState<SubtestCode | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [finalizing, setFinalizing] = useState(false);

  const queue = useTryoutBuilderQueue({
    workspace, profile, onWorkspaceChange: setWorkspace, onNotice: setNotice, onRequireApiKey: () => setSettingsOpen(true),
  });

  useHardwareBackHandler(Boolean(manualSlotCode) || settingsOpen, () => {
    if (manualSlotCode) setManualSlotCode(null);
    else setSettingsOpen(false);
  });

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() => Promise.all([getActiveWorkspace(), db.packages.toArray()]))
      .then(([ws, pkgs]) => { if (active) { setWorkspace(ws); setPackages(pkgs); } })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(id);
  }, [notice]);

  const persistWorkspace = useCallback(async (next: TryoutWorkspaceRecord) => {
    const saved = await saveTryoutWorkspace(next);
    setWorkspace(saved);
    return saved;
  }, []);

  if (!workspace) {
    return (
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
        <div className="clay-card p-6 w-full text-center">
          <p className="text-sm font-medium text-[#7B84A6]">Memuat Susun Try Out</p>
        </div>
      </main>
    );
  }

  const progress = getWorkspaceProgress(workspace);
  const isBusy = Boolean(queue.busySlot) || queue.queueRunning || finalizing;
  const activeManualSlot = manualSlotCode ? workspace.slots.find((s) => s.subtest === manualSlotCode) ?? null : null;

  const handleFillFromPool = async () => {
    queue.clearApiError();
    const { workspace: nextWs, addedTotal } = autoFillWorkspaceFromPool(workspace, packages);
    await persistWorkspace(nextWs);
    setNotice(addedTotal > 0 ? `${addedTotal} soal berhasil diambil dari koleksi paketmu.` : 'Belum ada soal tambahan yang cocok di paketmu. Lanjutkan pakai AI atau Masukkan Banyak Soal.');
  };

  const handleImportManualBatch = (questions: Question[], passages: Passage[], batchTag: string): number => {
    if (!manualSlotCode) return 0;
    const { workspace: nextWs, addedCount } = appendBatchToSlot(workspace, manualSlotCode, questions, passages, batchTag);
    if (addedCount > 0) {
      void persistWorkspace(nextWs);
      queue.clearApiError();
      setNotice(`+${addedCount} soal ${manualSlotCode} berhasil dimasukkan.`);
    }
    return addedCount;
  };

  const handleFinalizeAndStart = async () => {
    setFinalizing(true);
    try {
      const compiled = compileTryoutPackage(workspace, createSeedSuffix());
      if (!compiled.ok) { setNotice(compiled.error); return; }
      await upsertPackageSafely(compiled.pkg);
      await persistWorkspace({ ...workspace, compiledPackageId: compiled.pkg.id });
      const strictQuery = (workspace.strictPu ?? true) ? '&strictPu=1' : '';
      navigate(`/quiz?packageId=${encodeURIComponent(compiled.pkg.id)}&mode=simulation${strictQuery}`);
    } finally { setFinalizing(false); }
  };

  return (
    <div className="min-h-dvh">
      <main className="max-w-md lg:max-w-5xl mx-auto min-h-dvh px-4 lg:px-6 safe-top safe-bottom lg:pb-8 flex flex-col gap-4">
        <AppTopBar
          title="Susun Try Out" subtitle="Siapkan paket 160 atau 80 soal waktu resmi" onBack={() => navigate('/')}
          trailing={
            <button
              type="button" onClick={() => setSettingsOpen(true)}
              aria-label={'Profil Aktif · ' + profile.name + ' · ' + profile.model}
              className="clay-btn min-h-11 px-3 py-2 text-xs font-semibold text-[#1D2042] inline-flex items-center gap-1.5"
            >
              <Settings size={14} strokeWidth={2} className="text-[#5D6BFF]" />
              <span className="max-w-24 truncate">{profile.name || 'Atur API'}</span>
            </button>
          }
        />

        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
          <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:sticky lg:top-6">
            <TryoutSummaryCard
              filledQuestions={progress.filledQuestions} targetQuestions={progress.targetQuestions}
              totalDurationSeconds={progress.totalDurationSeconds} isComplete={progress.isComplete}
              isBusy={isBusy} finalizing={finalizing} queueStatus={queue.queueStatus}
              onStartSimulation={() => void handleFinalizeAndStart()}
            />
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7 lg:col-start-1 lg:row-start-1">
            <TryoutHeaderControls
              workspace={workspace} filledQuestions={progress.filledQuestions} isComplete={progress.isComplete}
              isBusy={isBusy} queueRunning={queue.queueRunning}
              onTitleChange={(title) => void persistWorkspace({ ...workspace, title })}
              onPresetChange={(preset: TryoutPresetId) => void persistWorkspace(applyPresetToWorkspace(workspace, preset))}
              onDifficultyChange={(difficulty: TryoutDifficulty) => void persistWorkspace({ ...workspace, difficulty })}
              onStrictPuChange={(strictPu: boolean) => void persistWorkspace({ ...workspace, strictPu })}
              onFillFromPool={() => void handleFillFromPool()} onAutoFillApi={() => void queue.autoFillAllApi()}
              onStopQueue={queue.stopQueue}
              onResetWorkspace={() => void resetTryoutWorkspace(workspace.preset, workspace.difficulty).then(setWorkspace)}
            />

            {queue.apiError && (
              <div className="clay-card p-4 border border-[#DC2626]/25 flex flex-col gap-2.5">
                <div className="flex items-start gap-2 text-xs text-[#DC2626] font-medium">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{queue.apiError.message}</span>
                </div>
                <button
                  type="button" onClick={() => setManualSlotCode(queue.apiError!.subtest)}
                  className="clay-btn min-h-11 py-2 px-3 text-xs font-semibold text-[#1D2042] inline-flex items-center justify-center gap-1.5"
                >
                  <ClipboardPaste size={14} />
                  Isi {queue.apiError.subtest} lewat Masukkan Banyak Soal
                </button>
              </div>
            )}

            <section className="flex flex-col gap-3" aria-label="Daftar 7 slot subtes">
              {workspace.slots.map((slot) => (
                <TryoutSlotCard
                  key={slot.subtest} slot={slot} isGeneratingThis={queue.busySlot === slot.subtest} isAnyBusy={isBusy}
                  onGenerateBatchApi={() => void queue.generateSingleSlot(slot.subtest)}
                  onOpenManualModal={() => setManualSlotCode(slot.subtest)}
                  onClearSlot={() => void persistWorkspace(clearSlotInWorkspace(workspace, slot.subtest))}
                />
              ))}
            </section>
          </div>
        </div>

        <button
          type="button" disabled={!progress.isComplete || isBusy} onClick={() => void handleFinalizeAndStart()}
          className={`lg:hidden w-full py-3.5 px-5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
            progress.isComplete && !isBusy ? 'clay-accent text-white' : 'clay-btn text-[#7B84A6] opacity-60'
          }`}
        >
          <Play size={16} strokeWidth={2.2} />
          {finalizing ? 'Menyimpan Try Out…' : progress.isComplete ? 'Simpan & Mulai Try Out' : `Lengkapi ${progress.targetQuestions - progress.filledQuestions} Soal Lagi`}
        </button>
      </main>

      {activeManualSlot && (
        <BatchImportModal
          slot={activeManualSlot} difficulty={workspace.difficulty}
          onImportBatch={handleImportManualBatch} onClose={() => setManualSlotCode(null)}
        />
      )}
      {settingsOpen && activeProfile && (
        <AiSettingsModal settings={activeProfile} onClose={() => setSettingsOpen(false)} />
      )}
      <Snackbar message={(settingsOpen && loadError) || notice} />
    </div>
  );
}

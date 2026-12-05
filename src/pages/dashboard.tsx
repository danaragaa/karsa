import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, RotateCcw, Timer } from 'lucide-react';
import { BottomNav } from '../components/clay/BottomNav';
import { PackageManagerBar } from '../components/clay/PackageManagerBar';
import { ResumeSimulationCard } from '../components/clay/ResumeSimulationCard';
import { SubtestBentoCard } from '../components/clay/SubtestBentoCard';
import { db, deletePackageSafely, initAndSeedDb } from '../db/database';
import { clearActiveSimulationDraft, getActiveSimulationDraft } from '../db/simulation-drafts';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import type { QuestionPackage, SubtestCode } from '../types/snbt';
import type { SimulationDraftRecord } from '../types/tryout';

const ImportPackageModal = lazy(() => import('../components/clay/ImportPackageModal'));

async function fetchDashboardSnapshot() {
  await initAndSeedDb();
  const [pkgs, sessions, errors, draft] = await Promise.all([
    db.packages.toArray(),
    db.sessions.toArray(),
    db.errorBank.toArray(),
    getActiveSimulationDraft(),
  ]);
  const validDraft = draft && pkgs.some((p) => p.id === draft.packageId) ? draft : null;
  if (draft && !validDraft) await clearActiveSimulationDraft();
  return {
    pkgs,
    simCount: sessions.filter((s) => s.mode === 'simulation').length,
    errorCount: errors.filter((e) => !e.mastered).length,
    validDraft,
  };
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [simSessionCount, setSimSessionCount] = useState(0);
  const [unmasteredErrorCount, setUnmasteredErrorCount] = useState(0);
  const [activeDraft, setActiveDraft] = useState<SimulationDraftRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [packageSheetOpen, setPackageSheetOpen] = useState(false);

  useHardwareBackHandler(importOpen || packageSheetOpen, () => {
    if (importOpen) setImportOpen(false);
    else setPackageSheetOpen(false);
  });

  const applySnapshot = useCallback((snap: Awaited<ReturnType<typeof fetchDashboardSnapshot>>) => {
    setPackages(snap.pkgs);
    setSimSessionCount(snap.simCount);
    setUnmasteredErrorCount(snap.errorCount);
    setActiveDraft(snap.validDraft);
  }, []);

  const refreshData = useCallback(async () => {
    applySnapshot(await fetchDashboardSnapshot());
  }, [applySnapshot]);

  useEffect(() => {
    let active = true;
    fetchDashboardSnapshot()
      .then((snap) => {
        if (!active) return;
        applySnapshot(snap);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Gagal memuat data lokal');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applySnapshot]);

  useEffect(() => {
    if (!notice) return;
    const timerId = window.setTimeout(() => setNotice(null), 2800);
    return () => window.clearTimeout(timerId);
  }, [notice]);

  const activePackage = packages.find((p) => p.id === selectedPackageId) ?? packages[0] ?? null;

  if (loading || loadError || !activePackage) {
    return (
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
        <div className="clay-card p-6 w-full text-center">
          <p className={`text-sm font-medium ${loadError ? 'text-[#DC2626]' : 'text-[#7B84A6]'}`}>
            {loadError ?? (loading ? 'Memuat dashboard latihan' : 'Belum ada paket soal')}
          </p>
        </div>
      </main>
    );
  }

  const totalQuestions = activePackage.subtests.reduce((sum, s) => sum + s.questions.length, 0);
  const availableSubtests = new Set(activePackage.subtests.filter((s) => s.questions.length > 0).map((s) => s.code)).size;
  const coveragePct = Math.round((availableSubtests / 7) * 100);
  const totalMinutes = Math.max(1, Math.round(activePackage.subtests.reduce((sum, s) => sum + s.durationSeconds, 0) / 60));

  const handleOpenQuiz = (subtest?: SubtestCode, mode?: 'simulation') => {
    const params = new URLSearchParams({ packageId: activePackage.id });
    if (subtest) params.set('subtest', subtest);
    if (mode) params.set('mode', mode);
    navigate(`/quiz?${params.toString()}`);
  };

  const handleImported = async (importedPkg: QuestionPackage) => {
    setImportOpen(false);
    await refreshData();
    setSelectedPackageId(importedPkg.id);
    setNotice(`Paket "${importedPkg.title}" berhasil diimpor`);
  };

  const handleDeletePackage = async (packageId: string) => {
    const deleted = await deletePackageSafely(packageId);
    if (!deleted) {
      setNotice('Minimal 1 paket harus tetap tersimpan');
      return;
    }
    await refreshData();
    setSelectedPackageId(null);
    setNotice('Paket berhasil dihapus');
  };

  const handleDiscardDraft = async () => {
    await clearActiveSimulationDraft();
    setActiveDraft(null);
    setNotice('Draft simulasi dibuang');
  };

  return (
    <div className="min-h-dvh">
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom-nav flex flex-col gap-4">
        {notice && (
          <div role="status" className="reading-surface px-4 py-3 text-xs font-medium text-[#1D2042]">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {activeDraft && (
            <ResumeSimulationCard
              draft={activeDraft}
              onResume={(href) => navigate(href)}
              onDiscard={() => void handleDiscardDraft()}
            />
          )}

          <section
            className="col-span-2 clay-accent rounded-[26px] p-5 text-white flex flex-col gap-4"
            aria-label="Ringkasan latihan"
          >
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-xl font-semibold tracking-tight text-white">Karsa</h1>
              <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium text-white tabular-nums shrink-0">
                {packages.length} paket · {totalQuestions} soal
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-white/95 truncate">{activePackage.title}</p>
              <div className="flex items-center justify-between text-xs text-white/85 tabular-nums">
                <span>Cakupan subtes</span>
                <span>{availableSubtests} dari 7 terisi</span>
              </div>
              <div className="bg-white/25 h-2 w-full rounded-full overflow-hidden">
                <div className="bg-white h-full rounded-full" style={{ width: `${Math.max(8, coveragePct)}%` }} />
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleOpenQuiz()}
              className="clay-btn-hero w-full py-3 px-4 text-sm font-semibold text-white flex items-center justify-center gap-2"
            >
              Mulai Latihan
              <ArrowRight size={18} strokeWidth={1.75} />
            </button>
          </section>

          {packages.length > 1 && (
            <PackageManagerBar
              packages={packages}
              activePackage={activePackage}
              isOpen={packageSheetOpen}
              onOpen={() => setPackageSheetOpen(true)}
              onClose={() => setPackageSheetOpen(false)}
              onSelect={setSelectedPackageId}
              onDelete={(id) => void handleDeletePackage(id)}
            />
          )}

          <button
            type="button"
            onClick={() => handleOpenQuiz(undefined, 'simulation')}
            className="col-span-1 clay-card p-4 flex flex-col justify-between gap-3 text-left transition-transform active:scale-98"
          >
            <span className="clay-inset w-10 h-10 rounded-xl flex items-center justify-center text-[#1D2042]">
              <Timer size={18} strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#1D2042]">Simulasi UTBK</h2>
              <p className="mt-1 text-xs text-[#7B84A6] tabular-nums">{totalMinutes} mnt · {simSessionCount} sesi</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/error-bank')}
            className="col-span-1 clay-card p-4 flex flex-col justify-between gap-3 text-left transition-transform active:scale-98"
          >
            <span className="clay-inset w-10 h-10 rounded-xl flex items-center justify-center text-[#1D2042]">
              <RotateCcw size={18} strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#1D2042]">Error Bank</h2>
              <p className="mt-1 text-xs text-[#7B84A6] tabular-nums">{unmasteredErrorCount} perlu diulang</p>
            </div>
          </button>

          <SubtestBentoCard
            pkg={activePackage}
            onSelectSubtest={(code) => handleOpenQuiz(code)}
            onImportClick={() => setImportOpen(true)}
          />
        </div>
      </main>

      <BottomNav activeTab="home" errorCount={unmasteredErrorCount} />

      {importOpen && (
        <Suspense fallback={null}>
          <ImportPackageModal
            existingPackageIds={packages.map((p) => p.id)}
            onImported={(pkg) => void handleImported(pkg)}
            onClose={() => setImportOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

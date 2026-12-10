import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomNav } from '../components/clay/BottomNav';
import { DashboardActionGrid } from '../components/clay/DashboardActionGrid';
import { DashboardHeroCard } from '../components/clay/DashboardHeroCard';
import { PackageManagerBar } from '../components/clay/PackageManagerBar';
import { PackageOrganizer } from '../components/dashboard/PackageOrganizer';
import { BackupReminder } from '../components/dashboard/BackupReminder';
import { ResumeSessionBanner } from '../components/dashboard/ResumeSessionBanner';
import { Snackbar } from '../components/clay/Snackbar';
import { SubtestBentoCard } from '../components/clay/SubtestBentoCard';
import { TryoutPromoBanner } from '../components/clay/TryoutPromoBanner';
import { db, deletePackageSafely, initAndSeedDb } from '../db/database';
import { clearActiveSimulationDraft, getActiveSimulationDraft } from '../db/simulation-drafts';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import type { QuestionPackage, QuizSessionRecord, SubtestCode } from '../types/snbt';
import type { SimulationDraftRecord } from '../types/tryout';
import { isTryOutPackage } from '../utils/package-organizer';
import { countDueErrors, getNormalizedSrsState, isItemDue } from '../utils/srs-scheduler';
import { canSplitPuStrictly } from '../utils/strict-pu';

const ImportPackageModal = lazy(() => import('../components/clay/ImportPackageModal'));
const BackupRestoreModal = lazy(() => import('../components/clay/BackupRestoreModal'));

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
  const now = Date.now();
  const dueErrorCount = countDueErrors(errors, now);
  const scheduledErrorCount = errors.filter(
    (e) => !getNormalizedSrsState(e, now).mastered && !isItemDue(e, now),
  ).length;
  return {
    pkgs,
    sessions,
    simCount: sessions.filter((s) => s.mode === 'simulation').length,
    totalSessionCount: sessions.length,
    dueErrorCount,
    scheduledErrorCount,
    validDraft,
  };
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [sessions, setSessions] = useState<QuizSessionRecord[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [simSessionCount, setSimSessionCount] = useState(0);
  const [totalSessionCount, setTotalSessionCount] = useState(0);
  const [dueErrorCount, setDueErrorCount] = useState(0);
  const [scheduledErrorCount, setScheduledErrorCount] = useState(0);
  const [activeDraft, setActiveDraft] = useState<SimulationDraftRecord | null>(null);
  const [strictPuEnabled, setStrictPuEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [packageSheetOpen, setPackageSheetOpen] = useState(false);

  useHardwareBackHandler(importOpen || backupOpen || packageSheetOpen, () => {
    if (backupOpen) setBackupOpen(false);
    else if (importOpen) setImportOpen(false);
    else setPackageSheetOpen(false);
  });

  const applySnapshot = useCallback((snap: Awaited<ReturnType<typeof fetchDashboardSnapshot>>) => {
    setPackages(snap.pkgs);
    setSessions(snap.sessions);
    setSimSessionCount(snap.simCount);
    setTotalSessionCount(snap.totalSessionCount);
    setDueErrorCount(snap.dueErrorCount);
    setScheduledErrorCount(snap.scheduledErrorCount);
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
            {loadError ?? (loading ? 'Memuat beranda belajar' : 'Belum ada paket soal')}
          </p>
        </div>
      </main>
    );
  }

  const totalQuestions = activePackage.subtests.reduce((sum, s) => sum + s.questions.length, 0);
  const availableSubtests = new Set(activePackage.subtests.filter((s) => s.questions.length > 0).map((s) => s.code)).size;
  const coveragePct = Math.round((availableSubtests / 7) * 100);
  const totalMinutes = Math.max(1, Math.round(activePackage.subtests.reduce((sum, s) => sum + s.durationSeconds, 0) / 60));
  const canStrictPu = canSplitPuStrictly(activePackage.subtests);

  const handleOpenQuiz = (subtest?: SubtestCode, mode: 'practice' | 'simulation' = 'practice') => {
    const params = new URLSearchParams({ packageId: activePackage.id, mode });
    if (subtest) params.set('subtest', subtest);
    if (mode === 'simulation' && !subtest && canStrictPu && strictPuEnabled) params.set('strictPu', '1');
    navigate(`/quiz?${params.toString()}`);
  };

  const handleImported = async (importedPkg: QuestionPackage) => {
    setImportOpen(false);
    await refreshData();
    setSelectedPackageId(importedPkg.id);
    setNotice(`Paket "${importedPkg.title}" berhasil ditambahkan`);
  };

  const handleDeletePackage = async (packageId: string) => {
    const deleted = await deletePackageSafely(packageId);
    if (!deleted) {
      setNotice('Minimal 1 paket soal harus tetap tersimpan');
      return;
    }
    await refreshData();
    setSelectedPackageId(null);
    setNotice('Paket soal dihapus');
  };

  const handleDiscardDraft = async () => {
    await clearActiveSimulationDraft();
    setActiveDraft(null);
    setNotice('Simulasi tertunda dihapus');
  };

  return (
    <div className="min-h-dvh">
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom-nav flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <ResumeSessionBanner packageIds={packages.map((pkg) => pkg.id)} legacyDraft={activeDraft} onClearLegacy={() => void handleDiscardDraft()} />

          <DashboardHeroCard
            packageCount={packages.length}
            totalQuestions={totalQuestions}
            activeTitle={activePackage.title}
            availableSubtests={availableSubtests}
            coveragePct={coveragePct}
            isTryoutPackage={isTryOutPackage(activePackage, sessions)}
            onStartPractice={() => handleOpenQuiz(undefined, 'practice')}
            onStartSimulation={() => handleOpenQuiz(undefined, 'simulation')}
            onOpenBackup={() => setBackupOpen(true)}
          />

          <TryoutPromoBanner onOpen={() => navigate('/tryout-builder')} />

          <BackupReminder sessionCount={totalSessionCount} onOpen={() => setBackupOpen(true)} />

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

          <DashboardActionGrid
            totalMinutes={totalMinutes}
            simSessionCount={simSessionCount}
            totalSessionCount={totalSessionCount}
            dueErrorCount={dueErrorCount}
            scheduledErrorCount={scheduledErrorCount}
            canStrictPu={canStrictPu}
            strictPuEnabled={strictPuEnabled}
            onToggleStrictPu={() => setStrictPuEnabled((prev) => !prev)}
            onStartSimulation={() => handleOpenQuiz(undefined, 'simulation')}
            onOpenErrorBank={() => navigate('/error-bank')}
            onOpenHistory={() => navigate('/history')}
          />

          <SubtestBentoCard
            pkg={activePackage}
            onSelectSubtest={(code) => handleOpenQuiz(code)}
            onImportClick={() => setImportOpen(true)}
          />
        </div>

        <PackageOrganizer
          packages={packages}
          attempts={sessions}
          activePackageId={activePackage.id}
          onSelect={setSelectedPackageId}
          onNotice={setNotice}
        />
      </main>

      <BottomNav activeTab="home" errorCount={dueErrorCount} />
      <Snackbar message={notice} hasBottomNav />

      {importOpen && (
        <Suspense fallback={null}>
          <ImportPackageModal
            existingPackageIds={packages.map((p) => p.id)}
            onImported={(pkg) => void handleImported(pkg)}
            onClose={() => setImportOpen(false)}
          />
        </Suspense>
      )}

      {backupOpen && (
        <Suspense fallback={null}>
          <BackupRestoreModal
            onRestored={async (msg) => {
              setBackupOpen(false);
              setSelectedPackageId(null);
              await refreshData();
              setNotice(msg);
            }}
            onClose={() => setBackupOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

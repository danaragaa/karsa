import { Suspense, lazy, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomNav } from '../components/clay/BottomNav';
import { DashboardActionGrid } from '../components/clay/DashboardActionGrid';
import { DashboardHeroCard } from '../components/clay/DashboardHeroCard';
import { PackageManagerBar } from '../components/clay/PackageManagerBar';
import { Snackbar } from '../components/clay/Snackbar';
import { SubtestBentoCard } from '../components/clay/SubtestBentoCard';
import { TryoutPromoBanner } from '../components/clay/TryoutPromoBanner';
import { BackupReminder } from '../components/dashboard/BackupReminder';
import { PackageOrganizer } from '../components/dashboard/PackageOrganizer';
import { ResumeSessionBanner } from '../components/dashboard/ResumeSessionBanner';
import { AtomicMissionCard } from '../components/home/AtomicMissionCard';
import { AtomicSetupSheet } from '../components/home/AtomicSetupSheet';
import { deletePackageSafely } from '../db/database';
import { clearActiveSimulationDraft } from '../db/simulation-drafts';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import { useDashboardData } from '../hooks/useDashboardData';
import type { QuestionPackage, SubtestCode } from '../types/snbt';
import {
  loadAtomicHabits,
  saveAtomicPreferences,
  type AtomicHabitsState,
} from '../utils/atomic-habits-store';
import { buildAtomicQuizUrl } from '../utils/atomic-session-launcher';
import { isTryOutPackage } from '../utils/package-organizer';
import { canSplitPuStrictly } from '../utils/strict-pu';

const ImportPackageModal = lazy(() => import('../components/clay/ImportPackageModal'));
const BackupRestoreModal = lazy(() => import('../components/clay/BackupRestoreModal'));

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    packages, sessions, simSessionCount, totalSessionCount, dueErrorCount,
    scheduledErrorCount, activeDraft, setActiveDraft, loading, loadError, refreshData,
  } = useDashboardData();

  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [strictPuEnabled, setStrictPuEnabled] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [packageSheetOpen, setPackageSheetOpen] = useState(false);
  const [atomicSetupOpen, setAtomicSetupOpen] = useState(false);
  const [atomicState, setAtomicState] = useState<AtomicHabitsState>(() => loadAtomicHabits());

  useEffect(() => {
    const syncAtomic = () => setAtomicState(loadAtomicHabits());
    syncAtomic();
    window.addEventListener('karsa:atomic-updated', syncAtomic);
    return () => window.removeEventListener('karsa:atomic-updated', syncAtomic);
  }, []);

  useHardwareBackHandler(importOpen || backupOpen || packageSheetOpen, () => {
    if (backupOpen) setBackupOpen(false);
    else if (importOpen) setImportOpen(false);
    else setPackageSheetOpen(false);
  });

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
  const totalBankQuestions = packages.reduce(
    (sum, p) => sum + p.subtests.reduce((secSum, sec) => secSum + sec.questions.length, 0),
    0,
  );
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
      <main className="max-w-md lg:max-w-6xl mx-auto min-h-dvh px-4 lg:px-6 safe-top safe-bottom-nav lg:pb-8 flex flex-col gap-4">
        <AtomicMissionCard
          state={atomicState}
          hasQuestions={totalBankQuestions > 0}
          onEditSetup={() => setAtomicSetupOpen(true)}
          onStartAtomic={() => navigate(buildAtomicQuizUrl())}
          onPrepareQuestions={() => navigate('/generate')}
          onCopiedLog={setNotice}
        />

        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
          <div className="grid grid-cols-2 gap-4 lg:col-span-5 lg:sticky lg:top-6">
            <ResumeSessionBanner
              packageIds={packages.map((pkg) => pkg.id)}
              legacyDraft={activeDraft}
              onClearLegacy={() => void handleDiscardDraft()}
            />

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
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7">
            <SubtestBentoCard
              pkg={activePackage}
              onSelectSubtest={(code) => handleOpenQuiz(code)}
              onImportClick={() => setImportOpen(true)}
            />

            <PackageOrganizer
              packages={packages}
              attempts={sessions}
              activePackageId={activePackage.id}
              onSelect={setSelectedPackageId}
              onNotice={setNotice}
            />
          </div>
        </div>
      </main>

      <BottomNav activeTab="home" errorCount={dueErrorCount} />
      <Snackbar message={notice} hasBottomNav />

      {atomicSetupOpen && (
        <AtomicSetupSheet
          state={atomicState}
          onSave={(prefs) => {
            setAtomicState(saveAtomicPreferences(prefs));
            setNotice('Identitas & pemicu Atomic diperbarui');
          }}
          onClose={() => setAtomicSetupOpen(false)}
        />
      )}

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

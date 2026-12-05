import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, RotateCcw, Timer } from 'lucide-react';
import { BottomNav } from '../components/clay/BottomNav';
import { SubtestBentoCard } from '../components/clay/SubtestBentoCard';
import { db, initAndSeedDb } from '../db/database';
import type { QuestionPackage, SubtestCode } from '../types/snbt';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [simSessionCount, setSimSessionCount] = useState(0);
  const [unmasteredErrorCount, setUnmasteredErrorCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() => Promise.all([db.packages.toArray(), db.sessions.toArray(), db.errorBank.toArray()]))
      .then(([pkgs, sessions, errors]) => {
        if (!active) return;
        setPackages(pkgs);
        setSimSessionCount(sessions.filter((s) => s.mode === 'simulation').length);
        setUnmasteredErrorCount(errors.filter((e) => !e.mastered).length);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Gagal memuat data lokal.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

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
            {loadError ?? (loading ? 'Memuat dashboard latihan...' : 'Belum ada paket soal di penyimpanan lokal.')}
          </p>
        </div>
      </main>
    );
  }

  const totalQuestions = activePackage.subtests.reduce((sum, s) => sum + s.questions.length, 0);
  const availableSubtests = new Set(
    activePackage.subtests.filter((s) => s.questions.length > 0).map((s) => s.code),
  ).size;
  const coveragePct = Math.round((availableSubtests / 7) * 100);
  const totalMinutes = Math.max(
    1,
    Math.round(activePackage.subtests.reduce((sum, s) => sum + s.durationSeconds, 0) / 60),
  );

  const handleOpenQuiz = (subtest?: SubtestCode) => {
    const params = new URLSearchParams({ packageId: activePackage.id });
    if (subtest) params.set('subtest', subtest);
    navigate(`/quiz?${params.toString()}`);
  };

  return (
    <div className="min-h-dvh">
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom-nav flex flex-col gap-4">
        {notice && (
          <div role="status" className="reading-surface px-3.5 py-2.5 text-xs font-medium text-[#1D2042]">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <section
            className="col-span-2 clay-accent rounded-[26px] p-5 text-white flex flex-col gap-4"
            aria-label="Ringkasan latihan"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-white">Karsa</h1>
                <p className="text-xs text-white/80">Latihan UTBK-SNBT Offline</p>
              </div>
              <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium text-white tabular-nums shrink-0">
                {packages.length} paket · {totalQuestions} soal
              </span>
            </div>

            <p className="text-sm font-medium text-white/95 truncate">{activePackage.title}</p>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs text-white/85 tabular-nums">
                <span>Cakupan subtes paket</span>
                <span>
                  {availableSubtests} / 7 subtes ({coveragePct}%)
                </span>
              </div>
              <div className="bg-white/25 h-2.5 w-full rounded-full overflow-hidden">
                <div
                  className="bg-white h-full rounded-full"
                  style={{ width: `${Math.max(8, coveragePct)}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleOpenQuiz()}
              className="clay-btn-hero w-full py-3 px-4 text-sm font-semibold text-white flex items-center justify-center gap-2"
            >
              Mulai Latihan
              <ArrowRight size={16} strokeWidth={2} />
            </button>
          </section>

          {packages.length > 1 && (
            <section className="col-span-2 clay-card p-3.5 flex flex-col gap-2" aria-label="Pilih paket aktif">
              <span className="text-xs font-semibold text-[#7B84A6]">Paket Aktif</span>
              <div className="flex items-center gap-2 overflow-x-auto py-0.5">
                {packages.map((item) => {
                  const isSelected = item.id === activePackage.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPackageId(item.id)}
                      className={`px-3.5 py-2 rounded-[16px] text-xs font-semibold shrink-0 ${
                        isSelected ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
                      }`}
                    >
                      {item.title}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <button
            type="button"
            onClick={() => setNotice('Mode Simulasi UTBK segera hadir')}
            className="col-span-1 clay-card p-4 flex flex-col justify-between gap-3 text-left transition-transform active:scale-98"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="clay-inset w-10 h-10 flex items-center justify-center text-[#5D6BFF]">
                <Timer size={18} strokeWidth={1.75} />
              </span>
              <span className="text-[11px] font-medium text-[#7B84A6]">Segera</span>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#1D2042]">Simulasi UTBK</h2>
              <p className="mt-0.5 text-xs text-[#7B84A6] tabular-nums">
                {totalMinutes} mnt · {simSessionCount} sesi
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setNotice('Mode Drill Error Bank segera hadir')}
            className="col-span-1 clay-card p-4 flex flex-col justify-between gap-3 text-left transition-transform active:scale-98"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="clay-inset w-10 h-10 flex items-center justify-center text-[#5D6BFF]">
                <RotateCcw size={18} strokeWidth={1.75} />
              </span>
              <span className="text-xs font-semibold text-[#7B84A6] tabular-nums">{unmasteredErrorCount}</span>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#1D2042]">Error Bank</h2>
              <p className="mt-0.5 text-xs text-[#7B84A6] tabular-nums">
                {unmasteredErrorCount} soal belum tuntas
              </p>
            </div>
          </button>

          <SubtestBentoCard
            pkg={activePackage}
            onSelectSubtest={(code) => handleOpenQuiz(code)}
            onImportClick={() => setNotice('Fitur impor paket JSON segera hadir')}
          />
        </div>
      </main>

      <BottomNav
        activePackageId={activePackage.id}
        errorCount={unmasteredErrorCount}
        onPlaceholderClick={setNotice}
      />
    </div>
  );
}

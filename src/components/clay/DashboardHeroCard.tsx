import { useState } from 'react';
import { ArrowRight, HardDriveDownload, Palette } from 'lucide-react';
import { AppearanceModal } from './AppearanceModal';
import { KarsaBrandMark } from './KarsaBrandMark';

interface DashboardHeroCardProps {
  packageCount: number;
  totalQuestions: number;
  activeTitle: string;
  availableSubtests: number;
  coveragePct: number;
  isTryoutPackage?: boolean;
  onStartPractice: () => void;
  onStartSimulation?: () => void;
  onOpenBackup: () => void;
}

export function DashboardHeroCard({
  packageCount,
  totalQuestions,
  activeTitle,
  availableSubtests,
  coveragePct,
  isTryoutPackage = false,
  onStartPractice,
  onStartSimulation,
  onOpenBackup,
}: DashboardHeroCardProps) {
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const useSimulationPrimary = isTryoutPackage && Boolean(onStartSimulation);

  return (
    <>
      <section
        className="col-span-2 clay-accent rounded-[26px] p-5 text-white flex flex-col gap-4"
        aria-label="Ringkasan latihan"
      >
        <div className="flex items-center justify-between gap-2">
          <KarsaBrandMark />
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAppearanceOpen(true)}
              aria-label="Pengaturan Tampilan Baca"
              className="clay-btn-hero w-9 h-9 rounded-full flex items-center justify-center text-white"
            >
              <Palette size={16} strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={onOpenBackup}
              aria-label="Cadangkan dan Pulihkan Data"
              className="clay-btn-hero w-9 h-9 rounded-full flex items-center justify-center text-white"
            >
              <HardDriveDownload size={16} strokeWidth={2} />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-white/95 truncate min-w-0">
              {activeTitle}
            </p>
            <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-[11px] font-medium text-white tabular-nums shrink-0">
              {packageCount} paket · {totalQuestions} soal
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-white/85 tabular-nums">
            <span>Cakupan subtes</span>
            <span>{availableSubtests} dari 7 terisi</span>
          </div>
          <div className="bg-white/25 h-2 w-full rounded-full overflow-hidden">
            <div
              className="bg-white h-full rounded-full"
              style={{ width: `${Math.max(8, coveragePct)}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={useSimulationPrimary ? onStartSimulation : onStartPractice}
          className="clay-btn-hero w-full py-3 px-4 text-sm font-semibold text-white flex items-center justify-center gap-2"
        >
          {useSimulationPrimary ? 'Mulai Try Out' : 'Mulai Latihan'}
          <ArrowRight size={18} strokeWidth={1.75} />
        </button>

        {useSimulationPrimary && (
          <div className="-mt-1.5 flex flex-col items-center gap-1 text-center">
            <p className="text-[11px] text-white/80">Total 2027 195 mnt · subtes acuan 2026</p>
            <button
              type="button"
              onClick={onStartPractice}
              className="text-xs font-semibold text-white/95 underline underline-offset-2 py-0.5"
            >
              Kerjakan santai tanpa waktu
            </button>
          </div>
        )}
      </section>

      {appearanceOpen && (
        <AppearanceModal onClose={() => setAppearanceOpen(false)} />
      )}
    </>
  );
}

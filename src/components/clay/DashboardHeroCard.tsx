import { ArrowRight, HardDriveDownload } from 'lucide-react';

interface DashboardHeroCardProps {
  packageCount: number;
  totalQuestions: number;
  activeTitle: string;
  availableSubtests: number;
  coveragePct: number;
  onStartPractice: () => void;
  onOpenBackup: () => void;
}

export function DashboardHeroCard({
  packageCount,
  totalQuestions,
  activeTitle,
  availableSubtests,
  coveragePct,
  onStartPractice,
  onOpenBackup,
}: DashboardHeroCardProps) {
  return (
    <section
      className="col-span-2 clay-accent rounded-[26px] p-5 text-white flex flex-col gap-4"
      aria-label="Ringkasan latihan"
    >
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-semibold tracking-tight text-white">Karsa</h1>
        <div className="flex items-center gap-2 shrink-0">
          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium text-white tabular-nums">
            {packageCount} paket · {totalQuestions} soal
          </span>
          <button
            type="button"
            onClick={onOpenBackup}
            aria-label="Backup dan Pulihkan Data"
            className="clay-btn-hero w-8 h-8 rounded-xl flex items-center justify-center text-white"
          >
            <HardDriveDownload size={15} strokeWidth={2} />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-white/95 truncate">{activeTitle}</p>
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
        onClick={onStartPractice}
        className="clay-btn-hero w-full py-3 px-4 text-sm font-semibold text-white flex items-center justify-center gap-2"
      >
        Mulai Latihan
        <ArrowRight size={18} strokeWidth={1.75} />
      </button>
    </section>
  );
}

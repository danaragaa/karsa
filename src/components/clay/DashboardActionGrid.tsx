import { ChevronRight, History, RotateCcw, Timer } from 'lucide-react';

interface DashboardActionGridProps {
  totalMinutes: number;
  simSessionCount: number;
  totalSessionCount: number;
  dueErrorCount: number;
  scheduledErrorCount: number;
  canStrictPu: boolean;
  strictPuEnabled: boolean;
  onToggleStrictPu: () => void;
  onStartSimulation: () => void;
  onOpenErrorBank: () => void;
  onOpenHistory: () => void;
}

export function DashboardActionGrid({
  totalMinutes,
  simSessionCount,
  totalSessionCount,
  dueErrorCount,
  scheduledErrorCount,
  canStrictPu,
  strictPuEnabled,
  onToggleStrictPu,
  onStartSimulation,
  onOpenErrorBank,
  onOpenHistory,
}: DashboardActionGridProps) {
  const errorSubtext =
    dueErrorCount > 0
      ? `${dueErrorCount} soal siap diulang`
      : scheduledErrorCount > 0
        ? `Aman hari ini · ${scheduledErrorCount} soal menyusul`
        : '0 perlu diulang';
  return (
    <>
      <div className="col-span-1 clay-card p-4 flex flex-col justify-between gap-3">
        <button
          type="button"
          onClick={onStartSimulation}
          className="flex flex-col justify-between gap-3 text-left transition-transform active:scale-98"
        >
          <span className="clay-inset w-10 h-10 rounded-xl flex items-center justify-center text-[#1D2042]">
            <Timer size={18} strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[#1D2042]">Simulasi UTBK</h2>
            <p className="mt-1 text-xs text-[#7B84A6] tabular-nums">
              {totalMinutes} mnt · {simSessionCount} sesi
            </p>
          </div>
        </button>

        {canStrictPu && (
          <button
            type="button"
            onClick={onToggleStrictPu}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold text-center transition-colors ${
              strictPuEnabled
                ? 'bg-[#EEF1FF] text-[#5D6BFF]'
                : 'clay-inset text-[#7B84A6]'
            }`}
          >
            Aturan Resmi PU: {strictPuEnabled ? 'Aktif' : 'Mati'}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenErrorBank}
        className="col-span-1 clay-card p-4 flex flex-col justify-between gap-3 text-left transition-transform active:scale-98"
      >
        <div className="flex items-start justify-between gap-1.5">
          <span className="clay-inset w-10 h-10 rounded-xl flex items-center justify-center text-[#1D2042] shrink-0">
            <RotateCcw size={18} strokeWidth={1.75} />
          </span>
          {dueErrorCount > 0 && (
            <span className="clay-feedback-doubt px-2 py-0.5 rounded-full text-[10px] font-semibold tabular-nums shrink-0">
              {dueErrorCount} perlu diulang
            </span>
          )}
        </div>
        <div>
          <h2 className="text-sm font-semibold text-[#1D2042]">Ulasan Soal</h2>
          <p className="mt-1 text-xs text-[#7B84A6] tabular-nums leading-snug">
            {errorSubtext}
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={onOpenHistory}
        className="col-span-2 clay-card px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-transform active:scale-98"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="clay-inset w-10 h-10 rounded-xl flex items-center justify-center text-[#5D6BFF] shrink-0">
            <History size={18} strokeWidth={1.85} />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#1D2042] truncate">Perkembangan &amp; Riwayat</h2>
            <p className="text-xs text-[#7B84A6] tabular-nums truncate">
              {totalSessionCount} sesi selesai · Grafik nilai &amp; kecepatan jawab
            </p>
          </div>
        </div>
        <ChevronRight size={18} className="text-[#7B84A6] shrink-0" />
      </button>
    </>
  );
}

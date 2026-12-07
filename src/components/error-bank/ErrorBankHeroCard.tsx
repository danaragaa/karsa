import { ArrowRight, CheckCircle2 } from 'lucide-react';

interface ErrorBankHeroCardProps {
  dueTotalCount: number;
  scheduledTotalCount: number;
  masteredTotalCount: number;
  drillDueCount: number;
  drillScheduledCount: number;
  filterSuffix: string;
  onStartDueDrill: () => void;
  onStartScheduledDrill: () => void;
}

export function ErrorBankHeroCard({
  dueTotalCount,
  scheduledTotalCount,
  masteredTotalCount,
  drillDueCount,
  drillScheduledCount,
  filterSuffix,
  onStartDueDrill,
  onStartScheduledDrill,
}: ErrorBankHeroCardProps) {
  const hasDue = dueTotalCount > 0;

  return (
    <section
      className="clay-accent rounded-[24px] p-5 text-white flex flex-col gap-3.5"
      aria-label="Ringkasan jadwal SRS Error Bank"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-white/80">Spaced Repetition (SRS)</p>
          <p className="mt-0.5 text-2xl font-semibold tracking-tight tabular-nums">
            {hasDue ? `${dueTotalCount} jatuh tempo` : 'Beres hari ini!'}
          </p>
        </div>
        <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium text-white tabular-nums shrink-0">
          {masteredTotalCount} tuntas
        </span>
      </div>

      <p className="text-xs leading-relaxed text-white/85">
        {hasDue
          ? `Interval ulang bertahap H+1 → H+3 → H+7 → H+14 agar konsep benar-benar melekat.${scheduledTotalCount > 0 ? ` (${scheduledTotalCount} soal terjadwal berikutnya)` : ''}`
          : scheduledTotalCount > 0
            ? `Semua jadwal hari ini beres! Masih ada ${scheduledTotalCount} soal terjadwal yang akan muncul otomatis saat waktunya tiba.`
            : 'Semua jadwal hari ini beres! Soal salah atau lambat (>120 dtk) akan otomatis masuk antrean SRS.'}
      </p>

      {hasDue ? (
        <button
          type="button"
          disabled={drillDueCount === 0}
          onClick={onStartDueDrill}
          className="clay-btn-hero w-full py-3 px-4 text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-45 disabled:pointer-events-none"
        >
          Drill Jatuh Tempo ({drillDueCount} soal{filterSuffix})
          <ArrowRight size={17} strokeWidth={2} />
        </button>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="bg-white/15 rounded-2xl px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-white">
            <CheckCircle2 size={16} strokeWidth={2} className="shrink-0" />
            <span>Semua jadwal hari ini beres!</span>
          </div>
          {scheduledTotalCount > 0 && (
            <button
              type="button"
              disabled={drillScheduledCount === 0}
              onClick={onStartScheduledDrill}
              className="clay-btn-hero w-full py-2.5 px-4 text-xs font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-45 disabled:pointer-events-none"
            >
              Latih Terjadwal Lebih Awal ({drillScheduledCount} soal{filterSuffix})
              <ArrowRight size={15} strokeWidth={2} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}

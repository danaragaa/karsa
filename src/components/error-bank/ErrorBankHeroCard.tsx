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
      aria-label="Ringkasan ulasan soal"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-white/80">Jadwal Ulang Otomatis</p>
          <p className="mt-0.5 text-2xl font-semibold tracking-tight tabular-nums">
            {hasDue ? `${dueTotalCount} perlu diulang` : 'Ulasan hari ini selesai!'}
          </p>
        </div>
        <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium text-white tabular-nums shrink-0">
          {masteredTotalCount} dikuasai
        </span>
      </div>

      <p className="text-xs leading-relaxed text-white/85">
        {hasDue
          ? `Kita ulang bertahap supaya konsepnya benar-benar menempel.${scheduledTotalCount > 0 ? ` (${scheduledTotalCount} soal menyusul di jadwal berikutnya)` : ''}`
          : scheduledTotalCount > 0
            ? `Aman hari ini · ${scheduledTotalCount} soal menyusul sesuai jadwal berikutnya.`
            : 'Belum ada antrean hari ini. Soal yang salah atau dikerjakan >2 menit otomatis masuk ke sini.'}
      </p>

      {hasDue ? (
        <button
          type="button"
          disabled={drillDueCount === 0}
          onClick={onStartDueDrill}
          className="clay-btn-hero w-full py-3 px-4 text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-45 disabled:pointer-events-none"
        >
          Ulangi {drillDueCount} Soal{filterSuffix} Hari Ini
          <ArrowRight size={17} strokeWidth={2} />
        </button>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="bg-white/15 rounded-2xl px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-white">
            <CheckCircle2 size={16} strokeWidth={2} className="shrink-0" />
            <span>Ulasan hari ini selesai!</span>
          </div>
          {scheduledTotalCount > 0 && (
            <button
              type="button"
              disabled={drillScheduledCount === 0}
              onClick={onStartScheduledDrill}
              className="clay-btn-hero w-full py-2.5 px-4 text-xs font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-45 disabled:pointer-events-none"
            >
              Latih Soal Berikutnya Sekarang
              <ArrowRight size={15} strokeWidth={2} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}

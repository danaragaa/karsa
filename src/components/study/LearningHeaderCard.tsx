import { CalendarDays } from 'lucide-react';
import type { ScheduleBlock } from '../../data/learning-path-schedule';
import { SyncStatusPill } from '../layout/SyncStatusPill';

export type MateriSubTab = 'today' | 'path' | 'schedule';

interface LearningHeaderCardProps {
  checkedSubSteps: number;
  totalSubSteps: number;
  pct: number;
  daysToUtbk: number;
  activeBlock: ScheduleBlock;
  activeTab: MateriSubTab;
  onSelectTab: (tab: MateriSubTab) => void;
  onOpenStartDate: () => void;
}

const SUB_TABS: readonly { id: MateriSubTab; label: string }[] = [
  { id: 'today', label: 'Hari Ini' },
  { id: 'path', label: 'Jalur' },
  { id: 'schedule', label: 'Jadwal' },
];

export function LearningHeaderCard({
  checkedSubSteps,
  totalSubSteps,
  pct,
  daysToUtbk,
  activeBlock,
  activeTab,
  onSelectTab,
  onOpenStartDate,
}: LearningHeaderCardProps) {
  const countdownText =
    daysToUtbk > 0
      ? `${daysToUtbk} hari ke UTBK 2027`
      : daysToUtbk === 0
        ? 'Hari H UTBK 2027'
        : 'Masa pasca-UTBK 2027';

  return (
    <div className="flex flex-col gap-3">
      <section
        className="clay-accent rounded-3xl p-4 sm:p-5 text-white flex flex-col gap-3"
        aria-label="Ringkasan progres Peta Belajar UTBK 2027"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-white/80">
              {activeBlock.label} · {activeBlock.phaseLabel}
            </p>
            <p className="text-xl sm:text-2xl font-bold tracking-tight tabular-nums mt-0.5">
              {checkedSubSteps} / {totalSubSteps} sub-langkah
            </p>
          </div>
          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold text-white tabular-nums shrink-0">
            {pct}%
          </span>
        </div>

        <div className="bg-white/25 h-2 w-full rounded-full overflow-hidden">
          <div
            className="bg-white h-full rounded-full transition-all duration-300"
            style={{ width: `${pct > 0 ? Math.max(4, pct) : 0}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-white/18 px-2.5 py-1 rounded-xl text-[11px] font-semibold tabular-nums">
              {countdownText}
            </span>
            <SyncStatusPill compact />
          </div>
          <button
            type="button"
            onClick={onOpenStartDate}
            className="clay-btn-hero min-h-11 px-3 text-[11px] font-semibold text-white inline-flex items-center gap-1.5 shrink-0"
          >
            <CalendarDays size={14} strokeWidth={2} />
            <span>Atur Mulai</span>
          </button>
        </div>
      </section>

      <div
        className="clay-inset p-1.5 rounded-3xl grid grid-cols-3 gap-1.5"
        role="tablist"
        aria-label="Navigasi Peta Belajar"
      >
        {SUB_TABS.map(({ id, label }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(id)}
              className={`min-h-11 rounded-2xl text-xs font-bold transition-all ${
                isActive ? 'clay-btn text-(--accent-primary)' : 'text-(--text-muted)'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

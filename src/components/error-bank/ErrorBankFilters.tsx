import type { MistakeReason, SubtestCode } from '../../types/snbt';
import { MISTAKE_REASON_LIST } from './mistake-reasons';

export type ErrorBankTab = 'due' | 'scheduled' | 'mastered';

interface ErrorBankFiltersProps {
  activeTab: ErrorBankTab;
  dueCount: number;
  scheduledCount: number;
  masteredCount: number;
  selectedReason: MistakeReason | 'ALL';
  selectedSubtest: SubtestCode | 'ALL';
  subtestsInBucket: SubtestCode[];
  bucketTotal: number;
  onSelectTab: (tab: ErrorBankTab) => void;
  onSelectReason: (reason: MistakeReason | 'ALL') => void;
  onSelectSubtest: (subtest: SubtestCode | 'ALL') => void;
}

export function ErrorBankFilters({
  activeTab,
  dueCount,
  scheduledCount,
  masteredCount,
  selectedReason,
  selectedSubtest,
  subtestsInBucket,
  bucketTotal,
  onSelectTab,
  onSelectReason,
  onSelectSubtest,
}: ErrorBankFiltersProps) {
  const tabs: readonly { id: ErrorBankTab; label: string; sub: string }[] = [
    { id: 'due', label: `Hari Ini (${dueCount})`, sub: 'Perlu diulang' },
    { id: 'scheduled', label: `Nanti (${scheduledCount})`, sub: 'Jadwal berikutnya' },
    { id: 'mastered', label: `Dikuasai (${masteredCount})`, sub: 'Selesai diulang' },
  ];

  return (
    <>
      <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Status ulasan soal">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={`min-h-[46px] px-1.5 py-1.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-center ${
              activeTab === tab.id ? 'clay-pill-accent text-white' : 'clay-btn text-[#1D2042]'
            }`}
          >
            <span className="text-[11px] font-semibold tabular-nums whitespace-nowrap leading-tight">
              {tab.label}
            </span>
            <span className="text-[9.5px] leading-tight opacity-80">{tab.sub}</span>
          </button>
        ))}
      </div>

      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-2 px-2 py-2.5 -my-1.5"
        role="tablist"
        aria-label="Filter penyebab salah"
      >
        <button
          type="button"
          onClick={() => onSelectReason('ALL')}
          className={`px-3 py-2 text-xs font-semibold shrink-0 whitespace-nowrap ${
            selectedReason === 'ALL' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
          }`}
        >
          Semua Sebab
        </button>
        {MISTAKE_REASON_LIST.map((meta) => (
          <button
            key={meta.id}
            type="button"
            onClick={() => onSelectReason(meta.id)}
            className={`px-3 py-2 text-xs font-semibold shrink-0 whitespace-nowrap ${
              selectedReason === meta.id ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
            }`}
          >
            {meta.label}
          </button>
        ))}
      </div>

      {subtestsInBucket.length > 1 && (
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-2 px-2 py-2.5 -my-1.5"
          role="tablist"
          aria-label="Filter subtes ulasan soal"
        >
          <button
            type="button"
            onClick={() => onSelectSubtest('ALL')}
            className={`px-3 py-2 text-xs font-semibold shrink-0 tabular-nums ${
              selectedSubtest === 'ALL' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
            }`}
          >
            Semua ({bucketTotal})
          </button>
          {subtestsInBucket.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onSelectSubtest(code)}
              className={`px-3 py-2 text-xs font-semibold shrink-0 ${
                selectedSubtest === code ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

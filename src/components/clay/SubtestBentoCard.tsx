import {
  BookOpen,
  Brain,
  Calculator,
  FileText,
  Languages,
  Lightbulb,
  Plus,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import type { QuestionPackage, SubtestCode } from '../../types/snbt';

interface SubtestBentoCardProps {
  pkg: QuestionPackage;
  onSelectSubtest: (code: SubtestCode) => void;
  onImportClick: () => void;
}

const SUBTEST_META: readonly {
  code: SubtestCode;
  label: string;
  Icon: LucideIcon;
}[] = [
  { code: 'PU', label: 'Penalaran Umum', Icon: Brain },
  { code: 'PPU', label: 'Pengetahuan & Pemahaman Umum', Icon: Lightbulb },
  { code: 'PBM', label: 'Pemahaman Bacaan & Menulis', Icon: FileText },
  { code: 'PK', label: 'Pengetahuan Kuantitatif', Icon: Calculator },
  { code: 'LBI', label: 'Literasi Bahasa Indonesia', Icon: BookOpen },
  { code: 'LBE', label: 'Literasi Bahasa Inggris', Icon: Languages },
  { code: 'PM', label: 'Penalaran Matematika', Icon: TrendingUp },
];

export function SubtestBentoCard({
  pkg,
  onSelectSubtest,
  onImportClick,
}: SubtestBentoCardProps) {
  const countMap = new Map<SubtestCode, number>();
  pkg.subtests.forEach((section) => {
    countMap.set(
      section.code,
      (countMap.get(section.code) ?? 0) + section.questions.length,
    );
  });

  const activeCount = SUBTEST_META.filter(
    ({ code }) => (countMap.get(code) ?? 0) > 0,
  ).length;

  return (
    <section
      className="col-span-2 clay-card p-4 flex flex-col gap-3"
      aria-label="Daftar subtes"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#1D2042]">Pilih Subtes</h2>
        <span className="text-xs font-medium text-[#7B84A6] tabular-nums">
          {activeCount} / 7 tersedia
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        {SUBTEST_META.map(({ code, label, Icon }) => {
          const count = countMap.get(code) ?? 0;
          const isAvailable = count > 0;

          return (
            <button
              key={code}
              type="button"
              disabled={!isAvailable}
              title={label}
              aria-label={`${label}, ${count} soal`}
              onClick={() => onSelectSubtest(code)}
              className={`rounded-[20px] p-2.5 min-h-[84px] flex flex-col items-center justify-between gap-1 ${
                isAvailable
                  ? 'clay-btn text-[#1D2042]'
                  : 'clay-inset opacity-50 cursor-not-allowed text-[#7B84A6]'
              }`}
            >
              <Icon
                size={18}
                strokeWidth={1.75}
                className={isAvailable ? 'text-[#5D6BFF]' : 'text-[#7B84A6]'}
              />
              <span className="text-xs font-semibold">{code}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  isAvailable
                    ? 'clay-inset px-2 py-0.5 font-semibold text-[#5D6BFF]'
                    : 'font-medium text-[#7B84A6]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onImportClick}
          aria-label="Impor paket JSON"
          className="clay-inset rounded-[20px] p-2.5 min-h-[84px] flex flex-col items-center justify-center gap-1.5 text-[#5D6BFF] transition-transform active:scale-98"
        >
          <Plus size={18} strokeWidth={2} />
          <span className="text-xs font-semibold">+ Impor</span>
        </button>
      </div>
    </section>
  );
}

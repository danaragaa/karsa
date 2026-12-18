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
import { normalizeSubtestCode } from '../../utils/subtest-code';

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
  { code: 'LIP', label: 'Literasi Ilmu Pengetahuan (Sebelumnya LBI)', Icon: BookOpen },
  { code: 'LBE', label: 'Literasi Bahasa Inggris', Icon: Languages },
  { code: 'PM', label: 'Penalaran Matematika', Icon: TrendingUp },
];

export function SubtestBentoCard({
  pkg,
  onSelectSubtest,
  onImportClick,
}: SubtestBentoCardProps) {
  const countMap = new Map<SubtestCode, number>();
  let totalQuestions = 0;

  pkg.subtests.forEach((section) => {
    const count = section.questions.length;
    totalQuestions += count;
    const code = normalizeSubtestCode(section.code) ?? section.code;
    countMap.set(code, (countMap.get(code) ?? 0) + count);
  });

  return (
    <section
      className="col-span-2 clay-card p-4 flex flex-col gap-3"
      aria-label="Daftar subtes"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#1D2042]">Pilih Subtes</h2>
        <span className="text-xs font-medium text-[#7B84A6] tabular-nums">
          {totalQuestions} soal
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2">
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
              className={`rounded-2xl p-3 min-h-21 flex flex-col items-center justify-between gap-1 ${
                isAvailable
                  ? 'clay-btn text-[#1D2042]'
                  : 'clay-inset opacity-50 cursor-not-allowed text-[#7B84A6]'
              }`}
            >
              <Icon
                size={18}
                strokeWidth={1.75}
                className={isAvailable ? 'text-[#1D2042]' : 'text-[#7B84A6]'}
              />
              <span className="text-xs font-semibold">{code}</span>
              <span className="text-[11px] font-medium text-[#7B84A6] tabular-nums">
                {count}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onImportClick}
          aria-label="Tambah paket soal"
          className="clay-inset rounded-2xl p-2.5 min-h-21 flex flex-col items-center justify-center gap-1 text-[#1D2042] transition-transform active:scale-98"
        >
          <Plus size={18} strokeWidth={1.75} />
          <span className="text-[11px] font-semibold leading-tight text-center">Tambah Paket</span>
        </button>
      </div>
    </section>
  );
}

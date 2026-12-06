import { Gauge } from 'lucide-react';
import type { QuizSessionRecord } from '../../types/snbt';
import {
  computeSessionPacing,
  formatPaceSeconds,
  type PaceStatus,
} from '../../utils/pacing-benchmark';

interface PacingAnalysisCardProps {
  session: QuizSessionRecord;
}

const STATUS_BADGE_CLASS: Record<PaceStatus, string> = {
  ideal: 'bg-[#DCFCE7] text-[#16A34A]',
  slightly_slow: 'bg-[#FEF3C7] text-[#D97706]',
  needs_speedup: 'bg-[#FEE2E2] text-[#DC2626]',
};

export function PacingAnalysisCard({ session }: PacingAnalysisCardProps) {
  const items = computeSessionPacing(session);
  if (items.length === 0) return null;

  return (
    <section
      className="clay-card p-4 flex flex-col gap-3"
      aria-label="Analisis kecepatan per subtes"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="clay-inset w-8 h-8 rounded-xl flex items-center justify-center text-[#5D6BFF]">
            <Gauge size={16} strokeWidth={1.9} />
          </span>
          <h2 className="text-sm font-semibold text-[#1D2042]">
            Analisis Kecepatan
          </h2>
        </div>
        <span className="text-[11px] font-medium text-[#7B84A6]">
          Target SNPMB
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        {items.map((item) => (
          <div
            key={item.subtest}
            className="reading-surface px-3.5 py-2.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="clay-inset px-2 py-1 text-xs font-bold text-[#1D2042] shrink-0">
                {item.subtest}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1D2042] tabular-nums">
                  {formatPaceSeconds(item.actualAvgSeconds)}/soal
                </p>
                <p className="text-[11px] text-[#7B84A6] tabular-nums">
                  Target ≤ {formatPaceSeconds(item.targetSeconds)}
                </p>
              </div>
            </div>

            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${STATUS_BADGE_CLASS[item.status]}`}
            >
              {item.statusLabel}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

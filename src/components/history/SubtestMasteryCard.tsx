import { useMemo } from 'react';
import { BookOpen, Sparkles, Target } from 'lucide-react';
import type { QuizSessionRecord, SubtestCode } from '../../types/snbt';
import type { TopicProgressRecord } from '../../types/study';
import {
  buildSubtestPerformance,
  type AnalyticsPaceStatus,
} from '../../utils/history-analytics';
import { formatPaceSeconds } from '../../utils/pacing-benchmark';

interface SubtestMasteryCardProps {
  sessions: QuizSessionRecord[];
  topicProgress: TopicProgressRecord[];
  onOpenMateri: (subtest: SubtestCode) => void;
  onOpenGenerate: (subtest: SubtestCode, topicId: string) => void;
}

const PACE_BADGE_CLASS: Record<AnalyticsPaceStatus, string> = {
  fast: 'clay-feedback-correct rounded-lg',
  ideal: 'clay-option-selected rounded-lg text-[#1D2042]',
  slow: 'clay-feedback-wrong rounded-lg',
};

const PACE_SHORT_LABEL: Record<AnalyticsPaceStatus, string> = {
  fast: 'Cepat',
  ideal: 'Pas',
  slow: 'Terlalu Lama',
};

export function SubtestMasteryCard({
  sessions,
  topicProgress,
  onOpenMateri,
  onOpenGenerate,
}: SubtestMasteryCardProps) {
  const perf = useMemo(
    () => buildSubtestPerformance(sessions, topicProgress),
    [sessions, topicProgress],
  );

  if (!perf.hasData) return null;

  return (
    <section
      className="clay-card p-4 flex flex-col gap-3.5"
      aria-label="Kecepatan jawab dan akurasi 7 subtes"
    >
      <div className="flex items-center gap-2">
        <span className="clay-inset w-8 h-8 rounded-xl flex items-center justify-center text-[#5D6BFF] shrink-0">
          <Target size={16} strokeWidth={2} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-[#1D2042]">Kecepatan Jawab &amp; Akurasi</h2>
          <p className="text-[11px] text-[#7B84A6]">Perbandingan waktu jawabmu dengan estimasi acuan 2026</p>
        </div>
      </div>

      {perf.priorities.length > 0 && (
        <div className="reading-surface p-3.5 flex flex-col gap-2.5 border border-[#5D6BFF]/20">
          <span className="text-[11px] font-bold uppercase tracking-wide text-[#5D6BFF]">
            Subtes Prioritas
          </span>
          <div className="flex flex-col gap-2">
            {perf.priorities.map((item) => (
              <div
                key={item.subtest}
                className="flex items-center justify-between gap-2 flex-wrap"
              >
                <div className="text-xs text-[#1D2042] tabular-nums">
                  <strong className="font-bold">{item.subtest}</strong> · {item.accuracyPct}% benar
                  {item.avgSecPerQuestion !== null && (
                    <span className="text-[#7B84A6]">
                      {' '}
                      · {formatPaceSeconds(item.avgSecPerQuestion)}/soal
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenMateri(item.subtest)}
                    className="clay-pill px-2.5 py-1.5 text-[11px] font-semibold text-[#1D2042] inline-flex items-center gap-1"
                  >
                    <BookOpen size={11} />
                    Materi
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenGenerate(item.subtest, item.recommendedTopicId)}
                    className="clay-pill-accent px-2.5 py-1.5 text-[11px] font-semibold text-white inline-flex items-center gap-1"
                  >
                    <Sparkles size={11} />
                    Buat Soal
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {perf.items.map((item) => {
          const pct = item.accuracyPct ?? 0;
          const barColor =
            item.accuracyPct === null
              ? 'bg-[#CBD5E1]'
              : pct >= 75
                ? 'bg-[#16A34A]'
                : pct >= 55
                  ? 'bg-[#D97706]'
                  : 'bg-[#DC2626]';

          return (
            <div key={item.subtest} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="clay-inset px-2 py-0.5 text-[11px] font-bold text-[#1D2042] shrink-0">
                    {item.subtest}
                  </span>
                  <span className="font-semibold text-[#1D2042]">
                    {item.accuracyPct !== null ? `${item.accuracyPct}%` : '—'}
                  </span>
                  <span className="text-[11px] text-[#7B84A6]">({item.answeredCount})</span>
                </div>

                {item.avgSecPerQuestion !== null && item.paceStatus ? (
                  <span
                    className={`px-2 py-0.5 text-[10.5px] font-semibold shrink-0 ${PACE_BADGE_CLASS[item.paceStatus]}`}
                  >
                    {formatPaceSeconds(item.avgSecPerQuestion)} · {PACE_SHORT_LABEL[item.paceStatus]}
                  </span>
                ) : (
                  <span className="text-[11px] text-[#7B84A6] shrink-0">
                    Target {formatPaceSeconds(item.targetSecPerQuestion)}
                  </span>
                )}
              </div>

              <div className="clay-inset h-1.5 w-full rounded-full overflow-hidden">
                <div
                  className={`${barColor} h-full rounded-full transition-all`}
                  style={{ width: `${item.accuracyPct !== null ? Math.max(4, pct) : 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

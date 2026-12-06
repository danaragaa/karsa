import { useMemo } from 'react';
import { BookOpen, Sparkles, Target } from 'lucide-react';
import type { QuizSessionRecord, SubtestCode } from '../../types/snbt';
import type { TopicProgressRecord } from '../../types/study';
import { computeCrossSessionMastery } from '../../utils/mastery-stats';
import { formatPaceSeconds, type PaceStatus } from '../../utils/pacing-benchmark';

interface SubtestMasteryCardProps {
  sessions: QuizSessionRecord[];
  topicProgress: TopicProgressRecord[];
  onOpenMateri: (subtest: SubtestCode) => void;
  onOpenGenerate: (topicId: string) => void;
}

const PACE_DOT_CLASS: Record<PaceStatus, string> = {
  ideal: 'text-[#16A34A]',
  slightly_slow: 'text-[#D97706]',
  needs_speedup: 'text-[#DC2626]',
};

export function SubtestMasteryCard({
  sessions,
  topicProgress,
  onOpenMateri,
  onOpenGenerate,
}: SubtestMasteryCardProps) {
  const mastery = useMemo(
    () => computeCrossSessionMastery(sessions, topicProgress),
    [sessions, topicProgress],
  );

  if (!mastery.hasData) return null;

  return (
    <section
      className="clay-card p-4 flex flex-col gap-3.5"
      aria-label="Peta kekuatan 7 subtes lintas sesi"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="clay-inset w-8 h-8 rounded-xl flex items-center justify-center text-[#5D6BFF]">
            <Target size={16} strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[#1D2042]">Peta Kekuatan 7 Subtes</h2>
            <p className="text-[11px] text-[#7B84A6]">Agregasi akurasi &amp; kecepatan lintas sesi</p>
          </div>
        </div>
      </div>

      {mastery.priorities.length > 0 && (
        <div className="reading-surface p-3.5 flex flex-col gap-2.5 border border-[#5D6BFF]/20">
          <span className="text-[11px] font-bold uppercase tracking-wide text-[#5D6BFF]">
            Prioritas Latihan Berikutnya
          </span>
          <div className="flex flex-col gap-2">
            {mastery.priorities.map((item) => (
              <div
                key={item.subtest}
                className="flex items-center justify-between gap-2 flex-wrap"
              >
                <div className="text-xs text-[#1D2042] tabular-nums">
                  <strong className="font-bold">{item.subtest}</strong> · {item.accuracyPct}% benar
                  {item.avgSecondsPerQuestion !== null && (
                    <span className="text-[#7B84A6]">
                      {' '}
                      · {formatPaceSeconds(item.avgSecondsPerQuestion)}/soal
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenMateri(item.subtest)}
                    className="clay-pill px-2.5 py-1 text-[11px] font-semibold text-[#1D2042] inline-flex items-center gap-1"
                  >
                    <BookOpen size={11} />
                    Materi
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenGenerate(item.recommendedTopicId)}
                    className="clay-pill-accent px-2.5 py-1 text-[11px] font-semibold text-white inline-flex items-center gap-1"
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
        {mastery.items.map((item) => {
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
            <div key={item.subtest} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="clay-inset px-2 py-0.5 text-[11px] font-bold text-[#1D2042] shrink-0">
                    {item.subtest}
                  </span>
                  <span className="font-semibold text-[#1D2042]">
                    {item.accuracyPct !== null ? `${item.accuracyPct}%` : '—'}
                  </span>
                  <span className="text-[11px] text-[#7B84A6]">
                    ({item.attemptedQuestions} soal)
                  </span>
                </div>
                <span
                  className={`text-[11px] font-medium shrink-0 ${
                    item.paceStatus ? PACE_DOT_CLASS[item.paceStatus] : 'text-[#7B84A6]'
                  }`}
                >
                  {item.avgSecondsPerQuestion !== null
                    ? `${formatPaceSeconds(item.avgSecondsPerQuestion)} / ${formatPaceSeconds(item.targetSeconds)}`
                    : `Target ${formatPaceSeconds(item.targetSeconds)}`}
                </span>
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

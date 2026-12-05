import type { QuizSessionRecord } from '../../types/snbt';
import { computeSubtestStats, formatDuration } from '../../utils/session-stats';

interface ResultOverviewProps {
  session: QuizSessionRecord;
}

export function ResultOverview({ session }: ResultOverviewProps) {
  const accuracyPct =
    session.totalQuestions > 0
      ? Math.round((session.correctCount / session.totalQuestions) * 100)
      : 0;
  const totalTimeSeconds = session.attempts.reduce(
    (sum, item) => sum + item.timeSpentSeconds,
    0,
  );
  const avgSeconds =
    session.totalQuestions > 0
      ? Math.round(totalTimeSeconds / session.totalQuestions)
      : 0;
  const subtestStats = computeSubtestStats(session);

  return (
    <>
      <section
        className="clay-accent rounded-[26px] p-5 text-white flex flex-col gap-4"
        aria-label="Ringkasan hasil"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-white/85">
            {session.mode === 'simulation'
              ? 'Hasil Simulasi UTBK'
              : session.mode === 'error_bank'
                ? 'Hasil Drill Error Bank'
                : 'Hasil Latihan'}
          </span>
          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold text-white tabular-nums">
            {accuracyPct}%
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-xs text-white/85 truncate">
            {session.packageTitle}
          </p>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">
            {session.correctCount} / {session.totalQuestions} benar
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/15 rounded-2xl p-3 flex flex-col gap-1">
            <span className="text-xs text-white/80">Total durasi</span>
            <span className="text-sm font-semibold tabular-nums">
              {formatDuration(totalTimeSeconds)}
            </span>
          </div>
          <div className="bg-white/15 rounded-2xl p-3 flex flex-col gap-1">
            <span className="text-xs text-white/80">Rata-rata / soal</span>
            <span className="text-sm font-semibold tabular-nums">
              {avgSeconds} dtk
            </span>
          </div>
        </div>
      </section>

      <section
        className="clay-card p-4 flex flex-col gap-3"
        aria-label="Rincian per subtes"
      >
        <h2 className="text-sm font-semibold text-[#1D2042]">
          Rincian Subtes
        </h2>

        <div className="flex flex-col gap-3">
          {subtestStats.map((stat) => (
            <div key={stat.subtest} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="clay-inset px-2 py-1 font-semibold text-[#1D2042]">
                    {stat.subtest}
                  </span>
                  <span className="font-semibold text-[#1D2042]">
                    {stat.correct}/{stat.total} ({stat.accuracyPct}%)
                  </span>
                </div>
                <span className="text-[#7B84A6]">
                  {stat.avgTimeSeconds} dtk/soal
                </span>
              </div>
              <div className="clay-inset h-2 w-full rounded-full overflow-hidden">
                <div
                  className="bg-[#5D6BFF] h-full rounded-full"
                  style={{ width: `${stat.accuracyPct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

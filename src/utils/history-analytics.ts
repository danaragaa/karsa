import { SYLLABUS_TOPICS } from '../data/syllabus/index.ts';
import type { QuizSessionRecord, SubtestCode } from '../types/snbt';
import type { TopicProgressRecord } from '../types/study';
import { getTargetSecondsPerQuestion } from './pacing-benchmark.ts';
import { normalizeSubtestCode, SUBTEST_CODES } from './subtest-code.ts';

export type HistoryModeFilter = 'all' | 'simulation' | 'practice';
export type AnalyticsPaceStatus = 'fast' | 'ideal' | 'slow';

export const ALL_SUBTESTS_ORDER: readonly SubtestCode[] = SUBTEST_CODES;

export interface AccuracyTrendPoint {
  key: string;
  sessionId: number | null;
  dateLabel: string;
  packageTitle: string;
  accuracyPct: number;
  avgSecPerQuestion: number;
  mode: QuizSessionRecord['mode'];
  totalQuestions: number;
}

export interface AccuracyTrendResult {
  points: AccuracyTrendPoint[];
  deltaPct: number | null;
  latestAccuracyPct: number | null;
}

export interface SubtestPerformanceItem {
  subtest: SubtestCode;
  answeredCount: number;
  correctCount: number;
  accuracyPct: number | null;
  avgSecPerQuestion: number | null;
  targetSecPerQuestion: number;
  paceStatus: AnalyticsPaceStatus | null;
  recommendedTopicId: string;
}

export interface SubtestPerformanceResult {
  hasData: boolean;
  items: SubtestPerformanceItem[];
  priorities: SubtestPerformanceItem[];
}

export function filterSessionsByMode(
  sessions: readonly QuizSessionRecord[],
  modeFilter: HistoryModeFilter,
): QuizSessionRecord[] {
  if (modeFilter === 'simulation') return sessions.filter((s) => s.mode === 'simulation');
  if (modeFilter === 'practice') return sessions.filter((s) => s.mode !== 'simulation');
  return [...sessions];
}

function formatShortDate(iso: string, fallbackIndex: number): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return `#${fallbackIndex + 1}`;
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

export function buildAccuracyTrend(
  sessions: readonly QuizSessionRecord[],
  modeFilter: HistoryModeFilter = 'all',
  limit = 12,
): AccuracyTrendResult {
  const safeLimit = Math.max(1, Math.trunc(limit));
  const filtered = filterSessionsByMode(sessions, modeFilter).sort((a, b) =>
    (a.completedAt ?? '').localeCompare(b.completedAt ?? ''),
  );
  const sliced = filtered.slice(-safeLimit);

  const points: AccuracyTrendPoint[] = sliced.map((s, idx) => {
    const attempts = Array.isArray(s.attempts) ? s.attempts : [];
    const totalQuestions = s.totalQuestions > 0 ? s.totalQuestions : attempts.length;
    const accuracyPct =
      totalQuestions > 0 ? Math.round((s.correctCount / totalQuestions) * 100) : 0;
    const totalSec = attempts.reduce(
      (sum, a) => sum + (Number.isFinite(a.timeSpentSeconds) && a.timeSpentSeconds > 0 ? a.timeSpentSeconds : 0),
      0,
    );
    const avgSecPerQuestion = totalQuestions > 0 ? Math.round((totalSec / totalQuestions) * 10) / 10 : 0;

    return {
      key: typeof s.id === 'number' ? `s-${s.id}` : `idx-${idx}-${s.completedAt}`,
      sessionId: typeof s.id === 'number' ? s.id : null,
      dateLabel: formatShortDate(s.completedAt, idx),
      packageTitle: s.packageTitle || 'Sesi Latihan',
      accuracyPct,
      avgSecPerQuestion,
      mode: s.mode,
      totalQuestions,
    };
  });

  if (points.length === 0) {
    return { points, deltaPct: null, latestAccuracyPct: null };
  }

  let deltaPct: number | null = null;
  if (points.length >= 2) {
    const win = Math.min(3, Math.floor(points.length / 2));
    const recent = points.slice(-win);
    const prev = points.slice(points.length - win * 2, points.length - win);
    const avg = (list: AccuracyTrendPoint[]) =>
      list.reduce((sum, item) => sum + item.accuracyPct, 0) / list.length;
    deltaPct = Math.round(avg(recent) - avg(prev));
  }

  return {
    points,
    deltaPct,
    latestAccuracyPct: points[points.length - 1]?.accuracyPct ?? null,
  };
}

export function classifyAnalyticsPace(
  avgSec: number,
  targetSec: number,
): AnalyticsPaceStatus {
  const safeAvg = Number.isFinite(avgSec) && avgSec >= 0 ? avgSec : 0;
  if (safeAvg <= targetSec * 0.85) return 'fast';
  if (safeAvg <= targetSec * 1.15) return 'ideal';
  return 'slow';
}

export function pickRecommendedTopicId(
  subtest: SubtestCode,
  topicProgress: readonly TopicProgressRecord[] = [],
): string {
  const statusMap = new Map(topicProgress.map((r) => [r.topicId, r.status]));
  const inSubtest = SYLLABUS_TOPICS.filter((t) => t.subtest === subtest);
  return inSubtest.find((t) => statusMap.get(t.id) !== 'lulus')?.id ?? inSubtest[0]?.id ?? SYLLABUS_TOPICS[0].id;
}

export function buildSubtestPerformance(
  sessions: readonly QuizSessionRecord[],
  topicProgress: readonly TopicProgressRecord[] = [],
): SubtestPerformanceResult {
  const buckets = new Map<SubtestCode, { answered: number; correct: number; timed: number; sec: number }>();
  for (const code of ALL_SUBTESTS_ORDER) {
    buckets.set(code, { answered: 0, correct: 0, timed: 0, sec: 0 });
  }

  for (const s of sessions) {
    for (const a of Array.isArray(s.attempts) ? s.attempts : []) {
      const code = normalizeSubtestCode(a.subtest);
      const b = code ? buckets.get(code) : undefined;
      if (!b) continue;
      b.answered += 1;
      if (a.isCorrect) b.correct += 1;
      if (Number.isFinite(a.timeSpentSeconds) && a.timeSpentSeconds > 0) {
        b.timed += 1;
        b.sec += a.timeSpentSeconds;
      }
    }
  }

  let hasData = false;
  const items: SubtestPerformanceItem[] = ALL_SUBTESTS_ORDER.map((subtest) => {
    const b = buckets.get(subtest)!;
    const targetSecPerQuestion = getTargetSecondsPerQuestion(subtest);
    const recommendedTopicId = pickRecommendedTopicId(subtest, topicProgress);
    if (b.answered === 0) {
      return { subtest, answeredCount: 0, correctCount: 0, accuracyPct: null, avgSecPerQuestion: null, targetSecPerQuestion, paceStatus: null, recommendedTopicId };
    }
    hasData = true;
    const accuracyPct = Math.round((b.correct / b.answered) * 100);
    const avgSecPerQuestion = b.timed > 0 ? Math.round((b.sec / b.timed) * 10) / 10 : null;
    const paceStatus = avgSecPerQuestion !== null ? classifyAnalyticsPace(avgSecPerQuestion, targetSecPerQuestion) : null;
    return { subtest, answeredCount: b.answered, correctCount: b.correct, accuracyPct, avgSecPerQuestion, targetSecPerQuestion, paceStatus, recommendedTopicId };
  });

  const attempted = items.filter((i) => i.answeredCount > 0 && i.accuracyPct !== null);
  const sufficient = attempted.filter((i) => i.answeredCount >= 3);
  const pool = sufficient.length >= 2 ? sufficient : attempted;
  const ranked = [...pool].sort((a, b) => {
    const scoreA = (a.accuracyPct ?? 0) - (a.paceStatus === 'slow' ? 12 : 0);
    const scoreB = (b.accuracyPct ?? 0) - (b.paceStatus === 'slow' ? 12 : 0);
    return scoreA !== scoreB ? scoreA - scoreB : (a.accuracyPct ?? 0) - (b.accuracyPct ?? 0);
  });
  const weak = ranked.filter((i) => (i.accuracyPct ?? 100) < 75 || i.paceStatus === 'slow');
  const priorities = weak.length > 0 ? weak.slice(0, 2) : ranked.slice(0, 1);

  return { hasData, items, priorities };
}

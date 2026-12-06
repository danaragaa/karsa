import { SYLLABUS_TOPICS } from '../data/syllabus/index.ts';
import type { QuizSessionRecord, SubtestCode } from '../types/snbt';
import type { TopicProgressRecord } from '../types/study';
import {
  SNPMB_TARGET_SECONDS_PER_QUESTION,
  classifyPaceStatus,
  type PaceStatus,
} from './pacing-benchmark.ts';

export const ALL_SUBTESTS_ORDER: readonly SubtestCode[] = [
  'PU',
  'PPU',
  'PBM',
  'PK',
  'LBI',
  'LBE',
  'PM',
];

export interface SubtestMasteryItem {
  subtest: SubtestCode;
  attemptedQuestions: number;
  correctQuestions: number;
  accuracyPct: number | null;
  avgSecondsPerQuestion: number | null;
  targetSeconds: number;
  paceStatus: PaceStatus | null;
  paceLabel: string;
  readinessScore: number | null;
  recommendedTopicId: string;
}

export interface CrossSessionMasterySummary {
  hasData: boolean;
  items: SubtestMasteryItem[];
  priorities: SubtestMasteryItem[];
}

export function pickRecommendedTopicId(
  subtest: SubtestCode,
  topicProgress: TopicProgressRecord[] = [],
): string {
  const statusMap = new Map(topicProgress.map((rec) => [rec.topicId, rec.status]));
  const subtestTopics = SYLLABUS_TOPICS.filter((topic) => topic.subtest === subtest);
  const firstUnmastered = subtestTopics.find(
    (topic) => statusMap.get(topic.id) !== 'lulus',
  );
  return firstUnmastered?.id ?? subtestTopics[0]?.id ?? SYLLABUS_TOPICS[0].id;
}

export function computeCrossSessionMastery(
  sessions: QuizSessionRecord[],
  topicProgress: TopicProgressRecord[] = [],
): CrossSessionMasterySummary {
  const buckets = new Map<
    SubtestCode,
    { attempted: number; correct: number; timedCount: number; positiveSeconds: number }
  >();

  for (const code of ALL_SUBTESTS_ORDER) {
    buckets.set(code, { attempted: 0, correct: 0, timedCount: 0, positiveSeconds: 0 });
  }

  for (const session of sessions) {
    const attempts = Array.isArray(session.attempts) ? session.attempts : [];
    for (const attempt of attempts) {
      const bucket = buckets.get(attempt.subtest);
      if (!bucket) continue;
      bucket.attempted += 1;
      if (attempt.isCorrect) bucket.correct += 1;
      // Ignore 0-second attempts so legacy/unmeasured drills do not skew speed averages.
      if (Number.isFinite(attempt.timeSpentSeconds) && attempt.timeSpentSeconds > 0) {
        bucket.timedCount += 1;
        bucket.positiveSeconds += attempt.timeSpentSeconds;
      }
    }
  }

  let hasData = false;
  const items: SubtestMasteryItem[] = ALL_SUBTESTS_ORDER.map((subtest) => {
    const bucket = buckets.get(subtest)!;
    const targetSeconds = SNPMB_TARGET_SECONDS_PER_QUESTION[subtest];
    const recommendedTopicId = pickRecommendedTopicId(subtest, topicProgress);

    if (bucket.attempted === 0) {
      return {
        subtest,
        attemptedQuestions: 0,
        correctQuestions: 0,
        accuracyPct: null,
        avgSecondsPerQuestion: null,
        targetSeconds,
        paceStatus: null,
        paceLabel: 'Belum ada data',
        readinessScore: null,
        recommendedTopicId,
      };
    }

    hasData = true;
    const accuracyPct = Math.round((bucket.correct / bucket.attempted) * 100);
    const avgSecondsPerQuestion =
      bucket.timedCount > 0
        ? Math.round((bucket.positiveSeconds / bucket.timedCount) * 10) / 10
        : null;

    let paceStatus: PaceStatus | null = null;
    let paceLabel = 'Durasi belum tercatat';
    let pacePenalty = 0;

    if (avgSecondsPerQuestion !== null) {
      const classified = classifyPaceStatus(avgSecondsPerQuestion, targetSeconds);
      paceStatus = classified.status;
      paceLabel = classified.label;
      if (paceStatus === 'needs_speedup') pacePenalty = 12;
      else if (paceStatus === 'slightly_slow') pacePenalty = 5;
    }

    return {
      subtest,
      attemptedQuestions: bucket.attempted,
      correctQuestions: bucket.correct,
      accuracyPct,
      avgSecondsPerQuestion,
      targetSeconds,
      paceStatus,
      paceLabel,
      readinessScore: accuracyPct - pacePenalty,
      recommendedTopicId,
    };
  });

  const attemptedItems = items
    .filter((item) => item.attemptedQuestions > 0 && item.readinessScore !== null)
    .sort((a, b) => {
      const scoreDiff = (a.readinessScore ?? 0) - (b.readinessScore ?? 0);
      if (scoreDiff !== 0) return scoreDiff;
      return (a.accuracyPct ?? 0) - (b.accuracyPct ?? 0);
    });

  const weakCandidates = attemptedItems.filter(
    (item) => (item.accuracyPct ?? 100) < 85 || item.paceStatus !== 'ideal',
  );
  const priorities =
    weakCandidates.length > 0
      ? weakCandidates.slice(0, 2)
      : attemptedItems.slice(0, 1);

  return { hasData, items, priorities };
}

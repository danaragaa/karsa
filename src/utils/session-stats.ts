import type {
  Question,
  QuestionAttemptRecord,
  QuestionPackage,
  QuizSessionRecord,
  SubtestCode,
  UserAnswer,
} from '../types/snbt';
import { evaluateQuestionAnswer } from './quiz-evaluator.ts';
import { normalizeSubtestCode } from './subtest-code.ts';

export interface SubtestStat {
  subtest: SubtestCode;
  total: number;
  correct: number;
  accuracyPct: number;
  totalTimeSeconds: number;
  avgTimeSeconds: number;
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  if (safe < 60) return `${safe} dtk`;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return secs > 0 ? `${mins}m ${secs}d` : `${mins} mnt`;
}

export function buildSessionRecord(params: {
  pkg: QuestionPackage;
  mode: QuizSessionRecord['mode'];
  subtest: SubtestCode | 'ALL';
  startedAt: string;
  completedAt?: string;
  questions: Question[];
  answers: Record<string, UserAnswer>;
  timeSpent: Record<string, number>;
}): QuizSessionRecord {
  const attempts: QuestionAttemptRecord[] = params.questions.map((question) => {
    const answer = params.answers[question.id] ?? null;
    return {
      questionId: question.id,
      subtest: question.subtest,
      isCorrect: evaluateQuestionAnswer(question, answer),
      timeSpentSeconds: Math.max(0, Math.round(params.timeSpent[question.id] ?? 0)),
      answer,
    };
  });

  const correctCount = attempts.filter((a) => a.isCorrect).length;

  return {
    packageId: params.pkg.id,
    packageTitle: params.pkg.title,
    mode: params.mode,
    subtest: params.subtest,
    startedAt: params.startedAt,
    completedAt: params.completedAt ?? new Date().toISOString(),
    totalQuestions: attempts.length,
    correctCount,
    attempts,
  };
}

export function computeSubtestStats(session: QuizSessionRecord): SubtestStat[] {
  const order: SubtestCode[] = [];
  const buckets = new Map<
    SubtestCode,
    { total: number; correct: number; totalTimeSeconds: number }
  >();

  session.attempts.forEach((attempt) => {
    const code = normalizeSubtestCode(attempt.subtest) ?? attempt.subtest;
    let bucket = buckets.get(code);
    if (!bucket) {
      bucket = { total: 0, correct: 0, totalTimeSeconds: 0 };
      buckets.set(code, bucket);
      order.push(code);
    }
    bucket.total += 1;
    if (attempt.isCorrect) bucket.correct += 1;
    bucket.totalTimeSeconds += attempt.timeSpentSeconds;
  });

  return order.map((subtest) => {
    const b = buckets.get(subtest)!;
    return {
      subtest,
      total: b.total,
      correct: b.correct,
      accuracyPct: b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0,
      totalTimeSeconds: b.totalTimeSeconds,
      avgTimeSeconds: b.total > 0 ? Math.round(b.totalTimeSeconds / b.total) : 0,
    };
  });
}

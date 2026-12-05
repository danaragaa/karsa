import type { SubtestCode, UserAnswer } from './snbt';

export const ACTIVE_SIMULATION_DRAFT_ID = 'active-simulation';

export type AnswerValue = UserAnswer;

export interface SimulationDraftRecord {
  id: string;
  packageId: string;
  packageTitle: string;
  subtestFilter?: SubtestCode | null;
  subtestIndex: number;
  questionIndex: number;
  remainingSeconds: number;
  totalSubtests: number;
  answeredCount: number;
  totalQuestions: number;
  answers: Record<string, AnswerValue>;
  flaggedIds: string[];
  elapsedPerSubtest: Record<string, number>;
  questionTimeSpent?: Record<string, number>;
  startedAt: string;
  updatedAt: string;
}

export type TryoutPreset = 'full_utbk' | 'tps_only' | 'literasi_pm' | 'custom';

export interface TryoutSlot {
  subtest: SubtestCode;
  sourcePackageId: string | null;
  questionIds: string[];
  durationSeconds: number;
}

export interface TryoutWorkspaceRecord {
  id: string;
  title: string;
  preset: TryoutPreset;
  slots: TryoutSlot[];
  compiledPackageId?: string;
  updatedAt: string;
}

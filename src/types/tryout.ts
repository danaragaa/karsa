import type { Passage, Question, SubtestCode, UserAnswer } from './snbt';

export const ACTIVE_SIMULATION_DRAFT_ID = 'active-simulation';
export const ACTIVE_TRYOUT_WORKSPACE_ID = 'active-tryout-workspace';

export type AnswerValue = UserAnswer;

export interface SimulationDraftRecord {
  id: string;
  packageId: string;
  packageTitle: string;
  subtestFilter?: SubtestCode | null;
  strictPu?: boolean;
  subtestIndex: number;
  questionIndex: number;
  remainingSeconds: number;
  sectionDeadlineMs?: number | null;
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

export type TryoutPresetId = 'full_195' | 'half_97';
export type TryoutDifficulty = 'utbk' | 'hots';
export type PuSubBlockFocus =
  | 'Penalaran Induktif'
  | 'Penalaran Deduktif'
  | 'Penalaran Kuantitatif';

export interface TryoutSlot {
  subtest: SubtestCode;
  name: string;
  targetCount: number;
  durationSeconds: number;
  questions: Question[];
  passages: Passage[];
}

export interface TryoutWorkspaceRecord {
  id: string;
  title: string;
  preset: TryoutPresetId;
  difficulty: TryoutDifficulty;
  strictPu?: boolean;
  slots: TryoutSlot[];
  compiledPackageId?: string;
  updatedAt: string;
}

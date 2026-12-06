import type { SubtestCode } from './snbt';

export type TopicTier = 'fondasi' | 'inti' | 'hots';

export type TopicMasteryStatus = 'belum' | 'paham' | 'lulus';

export interface WorkedExample {
  prompt: string;
  steps: string[];
  answer: string;
  trapNote?: string;
}

export interface SyllabusTopic {
  id: string;
  subtest: SubtestCode;
  tier: TopicTier;
  title: string;
  summary: string;
  keyFormulas: string[];
  commonTraps: string[];
  workedExample?: WorkedExample;
}

export interface TopicProgressRecord {
  topicId: string;
  status: TopicMasteryStatus;
  personalNotes: string;
  updatedAt: string;
}

export interface AppSettingRecord {
  key: string;
  value: string;
}

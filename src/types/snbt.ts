export type SubtestCode = 'PU' | 'PPU' | 'PBM' | 'PK' | 'LBI' | 'LBE' | 'PM';

export type QuestionType = 'single_choice' | 'complex_table' | 'short_answer';

export interface Passage {
  id: string;
  title?: string;
  /** Mendukung paragraf dipisah \n\n dan rumus LaTeX inline $...$ */
  content: string;
  source?: string;
}

interface BaseQuestion {
  id: string;
  subtest: SubtestCode;
  type: QuestionType;
  /** Opsional: merujuk ke id pada array passages di paket */
  passageId?: string;
  /** Teks pertanyaan, mendukung LaTeX ($...$ inline, $$...$$ block) */
  prompt: string;
  /** Opsional: gambar lokal/base64/URL untuk soal grafik atau geometri */
  imageUrl?: string;
  /** Pembahasan langkah demi langkah, mendukung LaTeX */
  explanation: string;
  /** Tag topik opsional, misal: "Peluang", "Silogisme", "Kalimat Efektif" */
  topic?: string;
}

export interface SingleChoiceQuestion extends BaseQuestion {
  type: 'single_choice';
  options: {
    key: 'A' | 'B' | 'C' | 'D' | 'E';
    text: string;
  }[];
  correctKey: 'A' | 'B' | 'C' | 'D' | 'E';
}

export interface ComplexTableQuestion extends BaseQuestion {
  type: 'complex_table';
  /** Label dua kolom pilihan, misal ["Benar", "Salah"] atau ["Ya", "Tidak"] */
  columns: [string, string];
  rows: {
    id: string;
    statement: string;
    /** 0 untuk kolom pertama, 1 untuk kolom kedua */
    correctColumnIndex: 0 | 1;
  }[];
}

export interface ShortAnswerQuestion extends BaseQuestion {
  type: 'short_answer';
  /** Daftar variasi jawaban benar yang diterima (case-insensitive) */
  acceptedAnswers: string[];
  placeholder?: string;
  inputMode?: 'numeric' | 'text';
}

export type Question =
  | SingleChoiceQuestion
  | ComplexTableQuestion
  | ShortAnswerQuestion;

export interface SubtestSection {
  code: SubtestCode;
  name: string;
  /** Durasi blocking time dalam detik untuk mode simulasi */
  durationSeconds: number;
  questions: Question[];
}

export interface QuestionPackage {
  id: string;
  title: string;
  description?: string;
  version: string;
  createdAt: string;
  passages: Passage[];
  subtests: SubtestSection[];
}

/** Jawaban user yang tersimpan selama sesi */
export type UserAnswer =
  | { type: 'single_choice'; selectedKey: 'A' | 'B' | 'C' | 'D' | 'E' }
  | { type: 'complex_table'; selections: Record<string, 0 | 1> }
  | { type: 'short_answer'; value: string };

export interface QuestionAttemptRecord {
  questionId: string;
  subtest: SubtestCode;
  isCorrect: boolean;
  timeSpentSeconds: number;
  answer: UserAnswer | null;
}

export interface QuizSessionRecord {
  id?: number;
  packageId: string;
  packageTitle: string;
  mode: 'practice' | 'simulation' | 'error_bank';
  subtest: SubtestCode | 'ALL';
  startedAt: string;
  completedAt: string;
  totalQuestions: number;
  correctCount: number;
  attempts: QuestionAttemptRecord[];
}

export type MistakeReason = 'konsep' | 'teliti' | 'waktu' | 'jebakan';

export interface ErrorBankItem {
  questionId: string;
  packageId: string;
  subtest: SubtestCode;
  wrongCount: number;
  consecutiveCorrect: number;
  lastWrongAt: string;
  mastered: boolean;
  mistakeReason?: MistakeReason;
  srsStage?: number;
  nextReviewAt?: number;
  lastReviewedAt?: number;
  lapses?: number;
}
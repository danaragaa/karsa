import { z } from 'zod';
import type { QuestionPackage } from '../types/snbt';
import { findMissingContextIssues } from './context-validator.ts';

export interface ValidationIssue {
  path: string;
  message: string;
}

export type PackageValidationResult =
  | {
      ok: true;
      pkg: QuestionPackage;
      subtestCount: number;
      totalQuestions: number;
    }
  | {
      ok: false;
      errors: ValidationIssue[];
    };

const SubtestCodeSchema = z.enum(['PU', 'PPU', 'PBM', 'PK', 'LBI', 'LBE', 'PM']);
const OptionKeySchema = z.enum(['A', 'B', 'C', 'D', 'E']);
const REQUIRED_OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'] as const;

const nonEmpty = (label: string) =>
  z.string({ error: `${label} harus berupa teks` }).trim().min(1, `${label} wajib diisi`);

const PassageSchema = z.object({
  id: nonEmpty('ID bacaan'),
  title: z.string().optional(),
  content: nonEmpty('Isi bacaan'),
  source: z.string().optional(),
});

const BaseQuestionFields = {
  id: nonEmpty('ID soal'),
  subtest: SubtestCodeSchema,
  passageId: z.string().trim().min(1, 'passageId tidak boleh kosong').optional(),
  prompt: nonEmpty('Teks pertanyaan'),
  imageUrl: z.string().trim().min(1).optional(),
  explanation: nonEmpty('Pembahasan'),
  topic: z.string().optional(),
};

const SingleChoiceSchema = z
  .object({
    ...BaseQuestionFields,
    type: z.literal('single_choice'),
    options: z
      .array(z.object({ key: OptionKeySchema, text: nonEmpty('Teks opsi') }))
      .min(4, 'Pilihan ganda minimal memiliki 4 opsi (A-D)')
      .max(5, 'Pilihan ganda maksimal memiliki 5 opsi (A-E)')
      .refine(
        (opts) => {
          const expected = REQUIRED_OPTION_KEYS.slice(0, opts.length);
          const keys = new Set(opts.map((o) => o.key));
          return keys.size === opts.length && expected.every((k) => keys.has(k));
        },
        { message: 'Opsi pilihan ganda wajib memuat kunci unik berurutan A-D (4 opsi) atau A-E (5 opsi)' },
      ),
    correctKey: OptionKeySchema,
  })
  .refine((q) => q.options.some((o) => o.key === q.correctKey), {
    path: ['correctKey'],
    message: 'correctKey wajib cocok dengan salah satu kunci opsi yang tersedia',
  });

const ComplexTableSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal('complex_table'),
  columns: z.tuple([nonEmpty('Label kolom 1'), nonEmpty('Label kolom 2')]),
  rows: z
    .array(
      z.object({
        id: nonEmpty('ID baris'),
        statement: nonEmpty('Pernyataan baris'),
        correctColumnIndex: z.union([z.literal(0), z.literal(1)], {
          error: 'correctColumnIndex wajib 0 atau 1',
        }),
      }),
    )
    .min(1, 'Tabel kompleks wajib memiliki minimal 1 pernyataan'),
});

const ShortAnswerSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal('short_answer'),
  acceptedAnswers: z
    .array(nonEmpty('Variasi jawaban benar'))
    .min(1, 'Minimal 1 variasi jawaban benar wajib diisi'),
  placeholder: z.string().optional(),
  inputMode: z.enum(['numeric', 'text']).optional(),
});

const QuestionSchema = z.discriminatedUnion('type', [
  SingleChoiceSchema,
  ComplexTableSchema,
  ShortAnswerSchema,
]);

const SubtestSectionSchema = z.object({
  code: SubtestCodeSchema,
  name: nonEmpty('Nama subtes'),
  durationSeconds: z
    .number({ error: 'durationSeconds harus berupa angka' })
    .int('durationSeconds harus bilangan bulat')
    .positive('durationSeconds harus lebih dari 0'),
  questions: z.array(QuestionSchema),
});

const QuestionPackageSchema = z
  .object({
    id: nonEmpty('ID paket'),
    title: nonEmpty('Judul paket'),
    description: z.string().optional(),
    version: nonEmpty('Versi paket'),
    createdAt: nonEmpty('Tanggal pembuatan'),
    passages: z.array(PassageSchema),
    subtests: z.array(SubtestSectionSchema).min(1, 'Minimal 1 subtes wajib diisi'),
  })
  .superRefine((pkg, ctx) => {
    const passageIds = new Set<string>();
    pkg.passages.forEach((p, idx) => {
      if (passageIds.has(p.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['passages', idx, 'id'],
          message: `ID bacaan "${p.id}" duplikat`,
        });
      }
      passageIds.add(p.id);
    });

    const questionIds = new Set<string>();
    let totalQuestions = 0;

    pkg.subtests.forEach((section, sIdx) => {
      section.questions.forEach((q, qIdx) => {
        totalQuestions += 1;
        if (questionIds.has(q.id)) {
          ctx.addIssue({
            code: 'custom',
            path: ['subtests', sIdx, 'questions', qIdx, 'id'],
            message: `ID soal "${q.id}" duplikat`,
          });
        }
        questionIds.add(q.id);

        if (q.subtest !== section.code) {
          ctx.addIssue({
            code: 'custom',
            path: ['subtests', sIdx, 'questions', qIdx, 'subtest'],
            message: `Subtes soal (${q.subtest}) tidak cocok dengan subtes section (${section.code})`,
          });
        }

        if (q.passageId && !passageIds.has(q.passageId)) {
          ctx.addIssue({
            code: 'custom',
            path: ['subtests', sIdx, 'questions', qIdx, 'passageId'],
            message: `passageId "${q.passageId}" tidak ditemukan pada daftar passages`,
          });
        }
      });
    });

    if (totalQuestions === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['subtests'],
        message: 'Paket harus berisi minimal 1 soal',
      });
    }
  });

function formatPath(path: PropertyKey[]): string {
  if (path.length === 0) return 'root';
  return path
    .map((part, idx) =>
      typeof part === 'number'
        ? `[${part}]`
        : idx === 0
          ? String(part)
          : `.${String(part)}`,
    )
    .join('');
}

function normalizeRawPackageAliases(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.subtests)) return raw;

  obj.subtests.forEach((section) => {
    if (!section || typeof section !== 'object' || Array.isArray(section)) return;
    const sec = section as Record<string, unknown>;
    if (!Array.isArray(sec.questions)) return;
    sec.questions.forEach((question) => {
      if (!question || typeof question !== 'object' || Array.isArray(question)) return;
      const q = question as Record<string, unknown>;
      if (q.passageId === undefined && typeof q.passage_id === 'string' && q.passage_id.trim()) {
        q.passageId = q.passage_id.trim();
      }
    });
  });

  return raw;
}

export function parseAndValidatePackageJson(rawText: string): PackageValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      errors: [{ path: 'JSON', message: 'Format sintaks JSON tidak valid (periksa tanda koma atau kurung)' }],
    };
  }

  const result = QuestionPackageSchema.safeParse(normalizeRawPackageAliases(parsed));
  if (!result.success) {
    return {
      ok: false,
      errors: result.error.issues.map((issue) => ({ path: formatPath(issue.path), message: issue.message })),
    };
  }

  const pkg = result.data as QuestionPackage;
  const contextIssues = findMissingContextIssues(pkg);
  if (contextIssues.length > 0) return { ok: false, errors: contextIssues };

  const subtestCount = pkg.subtests.filter((s) => s.questions.length > 0).length;
  const totalQuestions = pkg.subtests.reduce((sum, s) => sum + s.questions.length, 0);
  return { ok: true, pkg, subtestCount, totalQuestions };
}

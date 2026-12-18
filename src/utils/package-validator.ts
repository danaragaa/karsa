import { z } from 'zod';
import type { QuestionPackage } from '../types/snbt';
import { findMissingContextIssues } from './context-validator.ts';
import { tryParseRepairedJson } from './json-repair.ts';
import { normalizeRawPackage } from './package-normalizer.ts';

export interface ValidationIssue {
  path: string;
  message: string;
  subtest?: string;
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

function attachIssueSubtest(path: PropertyKey[], normalized: unknown): string | undefined {
  if (path[0] !== 'subtests' || typeof path[1] !== 'number') return undefined;
  if (!normalized || typeof normalized !== 'object' || Array.isArray(normalized)) return undefined;
  const subtests = (normalized as { subtests?: unknown }).subtests;
  if (!Array.isArray(subtests)) return undefined;
  const sec = subtests[path[1]];
  if (!sec || typeof sec !== 'object') return undefined;
  const code = (sec as { code?: unknown }).code;
  return typeof code === 'string' ? code : undefined;
}

export function validateNormalizedPackageObject(raw: unknown): PackageValidationResult {
  const normalized = normalizeRawPackage(raw);
  const result = QuestionPackageSchema.safeParse(normalized);
  if (!result.success) {
    return {
      ok: false,
      errors: result.error.issues.map((issue) => ({
        path: formatPath(issue.path),
        message: issue.message,
        subtest: attachIssueSubtest(issue.path, normalized),
      })),
    };
  }

  const pkg = result.data as QuestionPackage;
  const contextIssues = findMissingContextIssues(pkg).map((issue) => {
    const m = /^subtests\[(\d+)\]/.exec(issue.path);
    const subtest = m ? pkg.subtests[Number(m[1])]?.code : undefined;
    return subtest ? { ...issue, subtest } : issue;
  });
  if (contextIssues.length > 0) return { ok: false, errors: contextIssues };

  const subtestCount = pkg.subtests.filter((s) => s.questions.length > 0).length;
  const totalQuestions = pkg.subtests.reduce((sum, s) => sum + s.questions.length, 0);
  return { ok: true, pkg, subtestCount, totalQuestions };
}

export function parseAndValidatePackageJson(rawText: string): PackageValidationResult {
  const parsed = tryParseRepairedJson(rawText);
  if (!parsed.ok) return { ok: false, errors: [parsed.issue] };
  return validateNormalizedPackageObject(parsed.data);
}

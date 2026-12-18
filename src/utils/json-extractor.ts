import type { QuestionPackage } from '../types/snbt';
import {
  extractBalancedJsonCandidate,
  stripThinkBlocks,
  tryParseRepairedJson,
} from './json-repair.ts';
import {
  validateNormalizedPackageObject,
  type ValidationIssue,
} from './package-validator.ts';

export interface QuestionTypeCounts {
  singleChoice: number;
  complexTable: number;
  shortAnswer: number;
}

export type ExtractedPackageResult =
  | {
      ok: true;
      pkg: QuestionPackage;
      subtestCount: number;
      totalQuestions: number;
      extractedJson: string;
      typeCounts: QuestionTypeCounts;
    }
  | {
      ok: false;
      errors: ValidationIssue[];
      extractedJson: string | null;
    };

export function countQuestionTypes(pkg: QuestionPackage): QuestionTypeCounts {
  const counts: QuestionTypeCounts = {
    singleChoice: 0,
    complexTable: 0,
    shortAnswer: 0,
  };
  pkg.subtests.forEach((section) => {
    section.questions.forEach((q) => {
      if (q.type === 'single_choice') counts.singleChoice += 1;
      else if (q.type === 'complex_table') counts.complexTable += 1;
      else if (q.type === 'short_answer') counts.shortAnswer += 1;
    });
  });
  return counts;
}

export function extractJsonFromAiOutput(rawText: string): ExtractedPackageResult {
  const cleaned = stripThinkBlocks(rawText);
  if (!cleaned) {
    return {
      ok: false,
      extractedJson: null,
      errors: [
        {
          path: 'JSON',
          message: 'Teks masih kosong — tempel hasil dari AI terlebih dahulu',
        },
      ],
    };
  }

  const { json, truncated } = extractBalancedJsonCandidate(cleaned);
  if (!json) {
    return {
      ok: false,
      extractedJson: null,
      errors: [
        {
          path: 'JSON',
          message: truncated
            ? "Objek JSON terpotong atau belum selesai (pastikan seluruh output AI tersalin utuh hingga '}')"
            : "Tidak ditemukan objek JSON ('{...}') pada teks yang ditempel",
        },
      ],
    };
  }

  const parsed = tryParseRepairedJson(json);
  if (!parsed.ok) {
    return {
      ok: false,
      extractedJson: json,
      errors: [parsed.issue],
    };
  }

  const validation = validateNormalizedPackageObject(parsed.data);
  if (!validation.ok) {
    return {
      ok: false,
      extractedJson: parsed.repairedText,
      errors: validation.errors,
    };
  }

  return {
    ok: true,
    pkg: validation.pkg,
    subtestCount: validation.subtestCount,
    totalQuestions: validation.totalQuestions,
    extractedJson: parsed.repairedText,
    typeCounts: countQuestionTypes(validation.pkg),
  };
}

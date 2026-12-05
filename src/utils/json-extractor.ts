import type { QuestionPackage } from '../types/snbt';
import {
  parseAndValidatePackageJson,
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

const CODE_FENCE_RE = /```(?:json)?\s*([\s\S]*?)```/gi;

function extractBalancedJsonObject(source: string): {
  json: string | null;
  truncated: boolean;
} {
  const start = source.indexOf('{');
  if (start === -1) return { json: null, truncated: false };

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return { json: source.slice(start, i + 1), truncated: false };
      }
    }
  }

  return { json: null, truncated: true };
}

function selectJsonCandidate(cleaned: string): {
  json: string | null;
  truncated: boolean;
} {
  const fencedCandidates: string[] = [];
  for (const match of cleaned.matchAll(CODE_FENCE_RE)) {
    const body = match[1]?.trim();
    if (body && body.includes('{')) {
      fencedCandidates.push(body);
    }
  }

  for (const block of fencedCandidates) {
    const extracted = extractBalancedJsonObject(block);
    if (extracted.json) return extracted;
  }

  return extractBalancedJsonObject(cleaned);
}

function countQuestionTypes(pkg: QuestionPackage): QuestionTypeCounts {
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
  const cleaned = rawText.replace(/^\uFEFF/, '').trim();
  if (!cleaned) {
    return {
      ok: false,
      extractedJson: null,
      errors: [
        {
          path: 'JSON',
          message: 'Teks JSON masih kosong — tempel hasil dari AI terlebih dahulu',
        },
      ],
    };
  }

  const { json, truncated } = selectJsonCandidate(cleaned);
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

  const validation = parseAndValidatePackageJson(json);
  if (!validation.ok) {
    return {
      ok: false,
      extractedJson: json,
      errors: validation.errors,
    };
  }

  return {
    ok: true,
    pkg: validation.pkg,
    subtestCount: validation.subtestCount,
    totalQuestions: validation.totalQuestions,
    extractedJson: json,
    typeCounts: countQuestionTypes(validation.pkg),
  };
}

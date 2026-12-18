import { stripThinkBlocks } from './json-repair.ts';
import {
  countQuestionTypes,
  extractJsonFromAiOutput,
  type QuestionTypeCounts,
} from './json-extractor.ts';
import {
  looksLikeMarkdownPackage,
  parseMarkdownPackage,
} from './markdown-package-parser.ts';
import {
  validateNormalizedPackageObject,
  type ValidationIssue,
} from './package-validator.ts';

import type { QuestionPackage } from '../types/snbt';

export type SmartImportFormat = 'markdown' | 'json';

export type SmartPackageImportResult =
  | {
      ok: true;
      pkg: QuestionPackage;
      subtestCount: number;
      totalQuestions: number;
      extractedJson: string;
      typeCounts: QuestionTypeCounts;
      format: SmartImportFormat;
      warnings: string[];
    }
  | {
      ok: false;
      errors: ValidationIssue[];
      extractedJson: string | null;
      format: SmartImportFormat;
      warnings: string[];
    };

export function smartImportPackage(rawText: string): SmartPackageImportResult {
  const trimmed = stripThinkBlocks(rawText);
  if (!trimmed) {
    return {
      ok: false,
      format: 'markdown',
      warnings: [],
      extractedJson: null,
      errors: [{ path: 'Markdown', message: 'Teks masih kosong — tempel hasil dari AI terlebih dahulu.' }],
    };
  }

  const hasJsonSignal = /```json/i.test(trimmed) || trimmed.startsWith('{') || /^\[\s*\{/.test(trimmed);
  if (!hasJsonSignal && looksLikeMarkdownPackage(trimmed)) {
    const md = parseMarkdownPackage(trimmed);
    if (!md.ok) {
      return {
        ok: false,
        format: 'markdown',
        warnings: md.warnings,
        extractedJson: null,
        errors: md.errors,
      };
    }

    const validation = validateNormalizedPackageObject(md.rawPackage);
    if (!validation.ok) {
      return {
        ok: false,
        format: 'markdown',
        warnings: md.warnings,
        extractedJson: JSON.stringify(md.rawPackage, null, 2),
        errors: validation.errors,
      };
    }

    return {
      ok: true,
      pkg: validation.pkg,
      subtestCount: validation.subtestCount,
      totalQuestions: validation.totalQuestions,
      extractedJson: JSON.stringify(validation.pkg, null, 2),
      typeCounts: countQuestionTypes(validation.pkg),
      format: 'markdown',
      warnings: md.warnings,
    };
  }

  const jsonRes = extractJsonFromAiOutput(trimmed);
  if (!jsonRes.ok) {
    return {
      ok: false,
      format: 'json',
      warnings: [],
      extractedJson: jsonRes.extractedJson,
      errors: jsonRes.errors,
    };
  }

  return {
    ...jsonRes,
    format: 'json',
    warnings: [],
  };
}

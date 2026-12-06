import type { QuestionPackage } from '../types/snbt';
import type { ValidationIssue } from './package-validator.ts';

const MIN_PASSAGE_CONTENT_LENGTH = 40;

const PLACEHOLDER_PASSAGE_PATTERNS: readonly RegExp[] = [
  /^\s*\[(?:teks|bacaan|wacana|paragraf|passage|text|isi)[^\]]*\]\s*$/i,
  /^\s*\((?:isi\s+teks|teks\s+bacaan|masukkan\s+teks|tulis\s+teks)[^)]*\)\s*$/i,
  /^\.{3,}$/,
  /\bteks\s+paragraf\s+dipisah\b/i,
  /\[(?:isi\s+teks|tulis\s+bacaan|teks\s+bacaan\s+di\s+sini)[^\]]*\]/i,
];

const EXTERNAL_CONTEXT_PATTERNS: readonly RegExp[] = [
  /\bberdasarkan\s+(?:paragraf|teks|bacaan|wacana|artikel|kutipan|utas|tabel|grafik|diagram|data\s+(?:di\s+atas|tersebut|berikut))\b/i,
  /\bmenurut\s+(?:paragraf|teks|bacaan|wacana|artikel|penulis\s+teks)\b/i,
  /\b(?:teks|bacaan|wacana|paragraf|tabel|grafik|diagram)\s+(?:di\s+atas|tersebut)\b/i,
  /\b(?:pada|di|dalam)\s+paragraf\s+(?:ke-)?(?:\d+|pertama|kedua|ketiga|keempat|kelima|terakhir)\b/i,
  /\bkalimat\s*\(\d+\)/i,
  /\bbased\s+on\s+the\s+(?:passage|text|paragraph|table|graph|chart|author)\b/i,
  /\baccording\s+to\s+the\s+(?:passage|text|paragraph|author|thread)\b/i,
];

function isPlaceholderPassage(content: string): boolean {
  const trimmed = content.trim();
  return PLACEHOLDER_PASSAGE_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function findExternalContextPhrase(prompt: string): string | null {
  for (const pattern of EXTERNAL_CONTEXT_PATTERNS) {
    const match = prompt.match(pattern);
    if (match?.[0]) return match[0];
  }
  return null;
}

function isSelfContainedPrompt(prompt: string): boolean {
  const trimmed = prompt.trim();
  if (trimmed.length >= 320) return true;

  const nonEmptyLines = trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const tableLines = nonEmptyLines.filter((line) => /\|.+\|/.test(line));
  if (tableLines.length >= 2) return true;

  if (nonEmptyLines.length >= 3 && trimmed.length >= 180) return true;
  return false;
}

export function findMissingContextIssues(pkg: QuestionPackage): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  pkg.passages.forEach((passage, pIdx) => {
    const trimmed = passage.content.trim();
    if (trimmed.length < MIN_PASSAGE_CONTENT_LENGTH) {
      issues.push({
        path: `passages[${pIdx}].content`,
        message: `Isi bacaan "${passage.id}" terlalu singkat (${trimmed.length} karakter, minimal ${MIN_PASSAGE_CONTENT_LENGTH} karakter) — wajib tulis teks wacana utuh.`,
      });
      return;
    }

    if (isPlaceholderPassage(trimmed)) {
      issues.push({
        path: `passages[${pIdx}].content`,
        message: `Isi bacaan "${passage.id}" masih berupa teks placeholder — wajib tulis wacana bacaan lengkap.`,
      });
    }
  });

  pkg.subtests.forEach((section, sIdx) => {
    section.questions.forEach((q, qIdx) => {
      if (q.passageId) return;
      const matched = findExternalContextPhrase(q.prompt);
      if (!matched) return;
      if (isSelfContainedPrompt(q.prompt)) return;

      issues.push({
        path: `subtests[${sIdx}].questions[${qIdx}].passageId`,
        message: `Soal #${qIdx + 1} (${q.id}) merujuk "${matched}" tetapi tidak memiliki passageId yang tertaut ke bacaan di passages.`,
      });
    });
  });

  return issues;
}

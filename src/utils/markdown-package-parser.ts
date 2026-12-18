import { stripThinkBlocks } from './json-repair.ts';
import {
  draftToRawQuestion,
  isDraftComplete,
  KV_RE,
  parsePassageBlock,
  parseQuestionBlock,
  type DraftQuestion,
} from './markdown-question-parser.ts';
import type { ValidationIssue } from './package-validator.ts';
import { normalizeSubtestCode } from './question-normalizer.ts';

export type MarkdownParseResult =
  | { ok: true; rawPackage: Record<string, unknown>; warnings: string[] }
  | { ok: false; errors: ValidationIssue[]; warnings: string[] };

const PAKET_RE = /^(?:={2,}\s*PAKET\s*={2,}|#{1,4}\s*PAKET\b|\*\*PAKET\*\*)$/i;
const BACAAN_RE = /^(?:={2,}|#{1,4}|\*\*)\s*(?:BACAAN|WACANA|TEKS)\s+([A-Za-z0-9_-]+)(?:\s*[:|-]\s*(.+?))?(?:\s*(?:={2,}|\*\*))?\s*$/i;
const SOAL_RE = /^(?:(?:={2,}|#{1,4}|\*\*)\s*)?SOAL\s*(?:NO\.?\s*)?(\d+)(?:\s*(?:\||-|–|:|\()\s*([A-Za-z]{2,4})?[^)=*]*(?:\))?)?(?:\s*(?:={2,}|\*\*|:))?\s*$/i;

function unwrapOuterCodeFence(text: string): string {
  const m = /^```(?:markdown|md|text|txt)?\s*\n([\s\S]*?)(?:\n```)?\s*$/i.exec(text);
  if (m && (SOAL_RE.test(m[1]) || /===\s*SOAL|\bSOAL\s+1\b/i.test(m[1]))) return m[1].trim();
  return text;
}

export function looksLikeMarkdownPackage(rawText: string): boolean {
  const cleaned = stripThinkBlocks(rawText);
  if (!cleaned) return false;
  if (/(?:===|#{1,4}|\*\*)\s*SOAL\s*(?:NO\.?\s*)?\d+/i.test(cleaned)) return true;
  return /^\s*(?:===+\s*(?:PAKET|BACAAN)|SOAL\s+1\s*:)/im.test(cleaned);
}

export function parseMarkdownPackage(rawText: string): MarkdownParseResult {
  const cleaned = unwrapOuterCodeFence(stripThinkBlocks(rawText));
  const warnings: string[] = [];
  if (!cleaned) {
    return { ok: false, warnings, errors: [{ path: 'Markdown', message: 'Teks soal masih kosong.' }] };
  }

  const lines = cleaned.split(/\r?\n/);
  let pkgTitle: string | undefined;
  let pkgSubtest: string | undefined;
  const passages: { id: string; title?: string; source?: string; content: string }[] = [];
  const drafts: DraftQuestion[] = [];
  let currentBlock:
    | { kind: 'paket' }
    | { kind: 'bacaan'; id: string; title?: string; lines: string[] }
    | { kind: 'soal'; num: number; sub?: string; lines: string[] } = { kind: 'paket' };

  const flushBlock = () => {
    if (currentBlock.kind === 'bacaan') {
      const p = parsePassageBlock(currentBlock.id, currentBlock.title, currentBlock.lines);
      if (p.content) passages.push(p);
    } else if (currentBlock.kind === 'soal') {
      drafts.push(parseQuestionBlock(currentBlock.num, currentBlock.sub, currentBlock.lines));
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (PAKET_RE.test(trimmed)) { flushBlock(); currentBlock = { kind: 'paket' }; continue; }
    const bac = BACAAN_RE.exec(trimmed);
    if (bac) { flushBlock(); currentBlock = { kind: 'bacaan', id: bac[1].trim(), title: bac[2]?.trim(), lines: [] }; continue; }
    const soal = SOAL_RE.exec(trimmed);
    if (soal) { flushBlock(); currentBlock = { kind: 'soal', num: Number(soal[1]), sub: soal[2]?.trim(), lines: [] }; continue; }

    if (currentBlock.kind === 'paket') {
      const kv = KV_RE.exec(trimmed);
      const k = kv?.[1].trim().toLowerCase();
      if (k === 'judul' || k === 'title') pkgTitle = kv![2].trim();
      else if (k === 'subtes' || k === 'subtest') pkgSubtest = kv![2].trim();
    } else {
      currentBlock.lines.push(line);
    }
  }
  flushBlock();

  if (drafts.length === 0) {
    return {
      ok: false,
      warnings,
      errors: [{ path: 'Markdown', message: 'Tidak ditemukan blok "=== SOAL 1 ===" pada teks yang ditempel.' }],
    };
  }

  let activeDrafts = drafts;
  const last = drafts[drafts.length - 1];
  if (drafts.length > 1 && !isDraftComplete(last)) {
    activeDrafts = drafts.slice(0, -1);
    warnings.push(`Soal ke-${last.num} terpotong dan dilewati; ${activeDrafts.length} soal berhasil dimuat.`);
  }

  const usedPassageIds = new Set(activeDrafts.map((d) => d.passageId).filter((v): v is string => Boolean(v)));
  const cleanPassages = passages.filter((p) => usedPassageIds.has(p.id) || p.content.length >= 40);
  const subtestNorm = normalizeSubtestCode(pkgSubtest);

  return {
    ok: true,
    warnings,
    rawPackage: {
      title: pkgTitle,
      subtest: subtestNorm ?? pkgSubtest,
      passages: cleanPassages,
      questions: activeDrafts.map((d) => draftToRawQuestion(d, pkgSubtest)),
    },
  };
}

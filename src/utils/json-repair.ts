import { normalizeDelimiterCurlyQuotes, repairStringLiterals } from './json-repair-strings.ts';
import type { ValidationIssue } from './package-validator.ts';

const CODE_FENCE_RE = /```(?:jsonc?|javascript|js)?\s*([\s\S]*?)(?:```|$)/gi;

export function stripThinkBlocks(rawText: string): string {
  return rawText
    .replace(/^\uFEFF/, '')
    .replace(/<think\b[^>]*>[\s\S]*?(?:<\/think\s*>|$)/gi, '')
    .trim();
}

function scanBalancedBracket(source: string, start: number): { json: string | null; truncated: boolean; endIndex: number } {
  const open = source[start];
  const close = open === '{' ? '}' : ']';
  let depth = 0;
  let stringCloser: '"' | '”' | null = null;
  let escaped = false;

  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];
    if (stringCloser) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') { if (stringCloser === '"') stringCloser = null; }
      else if (ch === '”' && stringCloser === '”') {
        const nextNonWs = source.slice(i + 1).match(/^\s*([^\s])/)?.[1] ?? '';
        if (!nextNonWs || '[:,}]]'.includes(nextNonWs)) stringCloser = null;
      }
      continue;
    }
    if (ch === '"') stringCloser = '"';
    else if (ch === '“') stringCloser = '”';
    else if (ch === open) depth += 1;
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) return { json: source.slice(start, i + 1), truncated: false, endIndex: i + 1 };
    }
  }
  return { json: null, truncated: true, endIndex: source.length };
}

export function extractBalancedJsonCandidate(cleaned: string): { json: string | null; truncated: boolean } {
  for (const match of cleaned.matchAll(CODE_FENCE_RE)) {
    const body = match[1]?.trim() ?? '';
    const idxObj = body.indexOf('{');
    const idxArr = body.indexOf('[');
    const start = idxObj === -1 ? idxArr : idxArr === -1 ? idxObj : Math.min(idxObj, idxArr);
    if (start !== -1) {
      const res = scanBalancedBracket(body, start);
      if (res.json) return { json: res.json, truncated: false };
    }
  }

  const found: string[] = [];
  let sawTruncated = false;
  let pos = 0;
  while (pos < cleaned.length) {
    const nextObj = cleaned.indexOf('{', pos);
    const arrMatch = /\[\s*[{"]/g.exec(cleaned.slice(pos));
    const nextArr = arrMatch ? pos + arrMatch.index : -1;
    if (nextObj === -1 && nextArr === -1) break;
    const start = nextObj === -1 ? nextArr : nextArr === -1 ? nextObj : Math.min(nextObj, nextArr);
    const res = scanBalancedBracket(cleaned, start);
    if (res.json) {
      found.push(res.json);
      pos = res.endIndex;
    } else {
      sawTruncated = true;
      pos = start + 1;
    }
  }

  if (found.length > 0) {
    const preferred = found.find((c) => /"(?:subtests|questions)"|“(?:subtests|questions)”/.test(c));
    if (preferred) return { json: preferred, truncated: false };
    const longest = found.reduce((a, b) => (b.length > a.length ? b : a));
    return { json: longest, truncated: false };
  }
  return { json: null, truncated: sawTruncated };
}

function removeTrailingCommas(text: string): string {
  let out = '';
  let inString = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inString) {
      if (ch === '\\' && i + 1 < text.length) { out += ch + text[i + 1]; i += 1; continue; }
      if (ch === '"') inString = false;
      out += ch;
      continue;
    }
    if (ch === '"') { inString = true; out += ch; continue; }
    if (ch === ',') {
      const nextNonWs = text.slice(i + 1).match(/^\s*([^\s])/)?.[1] ?? '';
      if (nextNonWs === '}' || nextNonWs === ']') continue;
    }
    out += ch;
  }
  return out;
}

export function repairJsonText(candidate: string): string {
  const noCommentsCurlyFixed = normalizeDelimiterCurlyQuotes(candidate);
  const escaped = repairStringLiterals(noCommentsCurlyFixed);
  return removeTrailingCommas(escaped);
}

export function repairMissingCommasFallback(text: string): string {
  let out = '';
  let i = 0;
  let prevEndedValue = false;

  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) { out += ch; i += 1; continue; }
    if ('{[,:'.includes(ch)) {
      if (prevEndedValue && (ch === '{' || ch === '[')) out += ',';
      prevEndedValue = false;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === '}' || ch === ']') { prevEndedValue = true; out += ch; i += 1; continue; }
    if (prevEndedValue) { out += ','; prevEndedValue = false; }
    if (ch === '"') {
      const start = i;
      i += 1;
      while (i < text.length) {
        if (text[i] === '\\') { i += 2; continue; }
        if (text[i] === '"') { i += 1; break; }
        i += 1;
      }
      out += text.slice(start, i);
      const nextNonWs = text.slice(i).match(/^\s*([^\s])/)?.[1] ?? '';
      prevEndedValue = nextNonWs !== ':';
      continue;
    }
    const lit = /^(?:true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(text.slice(i))?.[0];
    if (lit) { out += lit; i += lit.length; prevEndedValue = true; continue; }
    out += ch;
    i += 1;
  }
  return removeTrailingCommas(out);
}

export function tryParseRepairedJson(candidate: string):
  | { ok: true; data: unknown; repairedText: string }
  | { ok: false; issue: ValidationIssue } {
  const repaired = repairJsonText(candidate);
  try {
    return { ok: true, data: JSON.parse(repaired), repairedText: repaired };
  } catch (firstErr) {
    const fallback = repairMissingCommasFallback(repaired);
    try {
      return { ok: true, data: JSON.parse(fallback), repairedText: fallback };
    } catch {
      return { ok: false, issue: describeJsonSyntaxError(repaired, firstErr) };
    }
  }
}

export function describeJsonSyntaxError(text: string, err: unknown): ValidationIssue {
  const msg = err instanceof Error ? err.message : String(err);
  const posMatch = /position\s+(\d+)/i.exec(msg);
  let index = posMatch ? Number(posMatch[1]) : -1;
  if (index < 0) {
    const lc = /line\s+(\d+)\s+column\s+(\d+)/i.exec(msg);
    if (lc) {
      const lines = text.split('\n');
      const targetLine = Number(lc[1]);
      let acc = 0;
      for (let l = 0; l < Math.min(targetLine - 1, lines.length); l += 1) acc += lines[l].length + 1;
      index = Math.min(text.length, acc + Math.max(0, Number(lc[2]) - 1));
    }
  }
  if (index < 0 || Number.isNaN(index)) {
    const preview = text.slice(0, 30).replace(/\s+/g, ' ');
    return { path: 'JSON', message: `Sintaks JSON tidak valid dekat "${preview}"` };
  }
  const before = text.slice(0, index);
  const lines = before.split('\n');
  const snippet = text.slice(Math.max(0, index - 15), Math.min(text.length, index + 15)).replace(/\s+/g, ' ');
  return {
    path: 'JSON',
    message: `Sintaks JSON bermasalah di baris ${lines.length} kolom ${lines[lines.length - 1].length + 1} ("...${snippet}...")`,
  };
}

import type { Passage, SubtestCode } from '../types/snbt';
import { calculateSubtestDurationSeconds } from './pacing-benchmark.ts';
import type { ValidationIssue } from './package-validator.ts';
import {
  isRecord,
  normalizeQuestionObject,
  pickNonEmptyString,
} from './question-normalizer.ts';
import {
  normalizeSubtestCode,
  normalizeSubtestSectionName,
  SUBTEST_DISPLAY_NAMES,
} from './subtest-code.ts';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

function normalizePassagesList(rawPassages: unknown): {
  passages: Passage[];
  contentMap: Map<string, string>;
} {
  const passages: Passage[] = [];
  const contentMap = new Map<string, string>();
  if (!Array.isArray(rawPassages)) return { passages, contentMap };

  rawPassages.forEach((item, idx) => {
    if (!isRecord(item)) return;
    const id = pickNonEmptyString(item.id) ?? `p-${idx + 1}`;
    const content = pickNonEmptyString(item.content, item.text, item.isi, item.wacana) ?? '';
    const title = pickNonEmptyString(item.title, item.judul);
    const source = pickNonEmptyString(item.source, item.sumber);
    const passage: Passage = { id, content };
    if (title) passage.title = title;
    if (source) passage.source = source;
    passages.push(passage);
    if (content) contentMap.set(content.replace(/\s+/g, ' ').trim(), id);
  });

  return { passages, contentMap };
}

function groupFlatQuestions(
  rawQuestions: unknown[],
  fallbackSubtest: SubtestCode,
): { code: SubtestCode; questions: unknown[] }[] {
  const order: SubtestCode[] = [];
  const buckets = new Map<SubtestCode, unknown[]>();

  rawQuestions.forEach((q) => {
    const qSub = isRecord(q) ? normalizeSubtestCode(q.subtest) : undefined;
    const code = qSub ?? fallbackSubtest;
    let list = buckets.get(code);
    if (!list) {
      list = [];
      buckets.set(code, list);
      order.push(code);
    }
    list.push(q);
  });

  return order.map((code) => ({ code, questions: buckets.get(code)! }));
}

export function normalizeRawPackage(raw: unknown): unknown {
  const rootObj: Record<string, unknown> | null = Array.isArray(raw)
    ? { questions: raw }
    : isRecord(raw)
      ? { ...raw }
      : null;

  if (!rootObj) return raw;

  const rootSubtest = normalizeSubtestCode(rootObj.subtest) ?? 'PK';
  const { passages, contentMap } = normalizePassagesList(rootObj.passages);

  const rawSections: unknown[] = Array.isArray(rootObj.subtests)
    ? rootObj.subtests
    : Array.isArray(rootObj.questions)
      ? groupFlatQuestions(rootObj.questions, rootSubtest)
      : [];

  let qCounter = 0;
  const usedQIds = new Set<string>();
  const collectExistingIds = (sections: unknown[]) => {
    sections.forEach((sec) => {
      if (!isRecord(sec) || !Array.isArray(sec.questions)) return;
      sec.questions.forEach((q) => {
        if (isRecord(q) && typeof q.id === 'string' && q.id.trim()) usedQIds.add(q.id.trim());
      });
    });
  };
  collectExistingIds(rawSections);

  const nextQuestionId = () => {
    do { qCounter += 1; } while (usedQIds.has(`q-${qCounter}`));
    const id = `q-${qCounter}`;
    usedQIds.add(id);
    return id;
  };

  const normalizedSections = rawSections.map((sec) => {
    if (!isRecord(sec)) return sec;
    const section: Record<string, unknown> = { ...sec };
    const codeNorm = normalizeSubtestCode(section.code ?? section.subtest ?? section.name);
    const hasExplicitCode = typeof section.code === 'string' && section.code.trim().length > 0;
    const resolvedCode: SubtestCode = codeNorm ?? rootSubtest;
    if (codeNorm) section.code = codeNorm;
    else if (!hasExplicitCode) section.code = rootSubtest;

    if (!pickNonEmptyString(section.name)) {
      section.name = SUBTEST_DISPLAY_NAMES[resolvedCode];
    } else {
      section.name = normalizeSubtestSectionName(resolvedCode, String(section.name));
    }

    const qList = Array.isArray(section.questions) ? section.questions : [];
    section.questions = qList.map((q) =>
      normalizeQuestionObject(q, resolvedCode, passages, contentMap, nextQuestionId),
    );

    const dur = Number(section.durationSeconds);
    if (!Number.isInteger(dur) || dur <= 0) {
      section.durationSeconds = calculateSubtestDurationSeconds(resolvedCode, Math.max(1, qList.length));
    } else {
      section.durationSeconds = dur;
    }

    return section;
  });

  const firstCode = isRecord(normalizedSections[0])
    ? normalizeSubtestCode(normalizedSections[0].code) ?? rootSubtest
    : rootSubtest;
  const title =
    pickNonEmptyString(rootObj.title, rootObj.judul) ??
    `Paket Latihan ${SUBTEST_DISPLAY_NAMES[firstCode] ?? firstCode}`;
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'paket';

  return {
    ...rootObj,
    id: pickNonEmptyString(rootObj.id) ?? `pkg-${slug}-${Date.now().toString(36).slice(-4)}`,
    title,
    version: pickNonEmptyString(rootObj.version) ?? '1.0.0',
    createdAt: pickNonEmptyString(rootObj.createdAt) ?? new Date().toISOString(),
    passages,
    subtests: normalizedSections,
  };
}

export function formatValidationIssueHuman(issue: ValidationIssue): string {
  const { path, message, subtest } = issue;
  if (path === 'JSON' || path === 'Markdown') return message;

  const qMatch = /^subtests\[(\d+)\]\.questions\[(\d+)\](?:\.(.+))?$/.exec(path);
  if (qMatch) {
    const qNum = Number(qMatch[2]) + 1;
    const rest = qMatch[3] ?? '';
    const prefix = subtest ? `Soal no. ${qNum} (${subtest})` : `Soal no. ${qNum}`;

    const optMatch = /^options\[(\d+)\]/.exec(rest);
    if (optMatch) {
      const optLetter = OPTION_LETTERS[Number(optMatch[1])] ?? `#${Number(optMatch[1]) + 1}`;
      return `${prefix} (opsi ${optLetter}): ${message}`;
    }
    const rowMatch = /^rows\[(\d+)\]/.exec(rest);
    if (rowMatch) return `${prefix} (baris tabel ${Number(rowMatch[1]) + 1}): ${message}`;
    if (rest === 'passageId') return `${prefix}: ${message.replace(/^Soal #\d+\s*\([^)]+\)\s*/i, '')}`;
    return `${prefix}: ${message}`;
  }

  const pMatch = /^passages\[(\d+)\]/.exec(path);
  if (pMatch) return `Bacaan no. ${Number(pMatch[1]) + 1}: ${message}`;

  const sMatch = /^subtests\[(\d+)\]/.exec(path);
  if (sMatch) return `Subtes ke-${Number(sMatch[1]) + 1}${subtest ? ` (${subtest})` : ''}: ${message}`;

  return path === 'root' ? message : `${path}: ${message}`;
}

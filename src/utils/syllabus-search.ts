import { SYLLABUS_TOPICS } from '../data/syllabus/index.ts';
import type { SyllabusTopic } from '../types/study.ts';

export type SyllabusMatchField =
  | 'Judul'
  | 'Konsep'
  | 'Rumus'
  | 'Jebakan'
  | 'Contoh Soal';

export interface SyllabusSearchHit {
  topic: SyllabusTopic;
  matchField: SyllabusMatchField;
  snippet: string;
}

function cleanSnippetText(raw: string): string {
  return raw
    .replace(/\$\$|\$|\\\(|\\\)|\\\[|\\\]|\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildSnippet(raw: string, queryLower: string): string {
  const cleaned = cleanSnippetText(raw);
  if (cleaned.length <= 96) return cleaned;

  const idx = cleaned.toLowerCase().indexOf(queryLower);
  if (idx === -1) return `${cleaned.slice(0, 93)}...`;

  const start = Math.max(0, idx - 32);
  const end = Math.min(cleaned.length, start + 96);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < cleaned.length ? '...' : '';
  return `${prefix}${cleaned.slice(start, end).trim()}${suffix}`;
}

function matchTopic(topic: SyllabusTopic, queryLower: string): SyllabusSearchHit | null {
  if (topic.title.toLowerCase().includes(queryLower)) {
    return {
      topic,
      matchField: 'Judul',
      snippet: buildSnippet(topic.summary, queryLower),
    };
  }

  for (const formula of topic.keyFormulas) {
    if (formula.toLowerCase().includes(queryLower)) {
      return {
        topic,
        matchField: 'Rumus',
        snippet: buildSnippet(formula, queryLower),
      };
    }
  }

  if (topic.summary.toLowerCase().includes(queryLower)) {
    return {
      topic,
      matchField: 'Konsep',
      snippet: buildSnippet(topic.summary, queryLower),
    };
  }

  for (const trap of topic.commonTraps) {
    if (trap.toLowerCase().includes(queryLower)) {
      return {
        topic,
        matchField: 'Jebakan',
        snippet: buildSnippet(trap, queryLower),
      };
    }
  }

  const example = topic.workedExample;
  if (example) {
    const parts = [
      example.prompt,
      ...example.steps,
      example.answer,
      example.trapNote ?? '',
    ];
    for (const part of parts) {
      if (part && part.toLowerCase().includes(queryLower)) {
        return {
          topic,
          matchField: 'Contoh Soal',
          snippet: buildSnippet(part, queryLower),
        };
      }
    }
  }

  return null;
}

export function searchSyllabusTopics(
  query: string,
  topics: readonly SyllabusTopic[] = SYLLABUS_TOPICS,
): SyllabusSearchHit[] {
  const queryLower = query.trim().toLowerCase();
  if (!queryLower) return [];

  const hits: SyllabusSearchHit[] = [];
  for (const topic of topics) {
    const hit = matchTopic(topic, queryLower);
    if (hit) hits.push(hit);
  }

  return hits.sort((a, b) => {
    const aScore = a.matchField === 'Judul' ? 0 : 1;
    const bScore = b.matchField === 'Judul' ? 0 : 1;
    return aScore - bScore;
  });
}

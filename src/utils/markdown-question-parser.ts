export interface DraftQuestion {
  num: number;
  subtest?: string;
  topic?: string;
  typeHint?: string;
  passageId?: string;
  promptLines: string[];
  options: { key: string; text: string }[];
  columns?: string[];
  rows: { statement: string; answer: string }[];
  keyRaw?: string;
  inputMode?: string;
  explanationLines: string[];
}

export const KV_RE = /^(?:[-*•]\s*)?\*{0,2}([A-Za-z ]+?)\*{0,2}\s*:\*{0,2}\s*(.*)$/;
const OPTION_LINE_RE = /^(?:[-*•]\s*)?\*{0,2}\(?([A-E])\)?[.)]\*{0,2}\s+(.+)$/;
const TABLE_ROW_RE = /^(?:[-*•]\s*|\d+[.)]\s*)?(.+?)\s*(?:=>|->)\s*(.+)$/;
const EMPTY_PASSAGE_RE = /^(?:-|tidak ada|none|null|n\/a|tanpa bacaan)$/i;

export function parsePassageBlock(id: string, titleHint: string | undefined, lines: string[]) {
  let title = titleHint?.trim();
  let source: string | undefined;
  let bodyStart = 0;

  for (let i = 0; i < Math.min(3, lines.length); i += 1) {
    const kv = KV_RE.exec(lines[i].trim());
    if (!kv) break;
    const k = kv[1].trim().toLowerCase();
    if (k === 'judul' || k === 'title') { title = kv[2].trim(); bodyStart = i + 1; }
    else if (k === 'sumber' || k === 'source') { source = kv[2].trim(); bodyStart = i + 1; }
    else break;
  }

  return { id, title, source, content: lines.slice(bodyStart).join('\n').trim() };
}

export function parseQuestionBlock(num: number, headerSubtest: string | undefined, lines: string[]): DraftQuestion {
  const q: DraftQuestion = {
    num,
    subtest: headerSubtest,
    promptLines: [],
    options: [],
    rows: [],
    explanationLines: [],
  };
  let mode: 'meta' | 'prompt' | 'option' | 'table' | 'explanation' = 'meta';

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (mode === 'explanation') { q.explanationLines.push(rawLine); continue; }

    const kv = KV_RE.exec(trimmed);
    const keyLower = kv ? kv[1].trim().toLowerCase() : '';
    const val = kv ? kv[2].trim() : '';

    if (kv && ['subtes', 'subtest'].includes(keyLower)) { q.subtest = val; continue; }
    if (kv && ['topik', 'topic'].includes(keyLower)) { q.topic = val; continue; }
    if (kv && ['tipe', 'type'].includes(keyLower)) { q.typeHint = val; continue; }
    if (kv && ['bacaan', 'passage', 'wacana'].includes(keyLower)) {
      if (val && !EMPTY_PASSAGE_RE.test(val)) q.passageId = val;
      continue;
    }
    if (kv && ['mode', 'input', 'inputmode'].includes(keyLower)) { q.inputMode = val.toLowerCase(); continue; }
    if (kv && ['tanya', 'pertanyaan', 'soal', 'prompt'].includes(keyLower)) {
      mode = 'prompt';
      if (val) q.promptLines.push(val);
      continue;
    }
    if (kv && ['kolom', 'columns'].includes(keyLower)) {
      q.columns = val.split('|').map((s) => s.trim()).filter(Boolean);
      mode = 'table';
      continue;
    }
    if (kv && ['tabel', 'pernyataan'].includes(keyLower)) { mode = 'table'; if (val) q.promptLines.push(val); continue; }
    if (kv && ['kunci', 'jawaban', 'kunci jawaban', 'answer'].includes(keyLower)) { q.keyRaw = val; continue; }
    if (kv && ['bahas', 'pembahasan', 'solusi', 'penjelasan', 'explanation'].includes(keyLower)) {
      mode = 'explanation';
      if (val) q.explanationLines.push(val);
      continue;
    }

    const opt = OPTION_LINE_RE.exec(trimmed);
    if (opt && mode !== 'table') {
      mode = 'option';
      q.options.push({ key: opt[1], text: opt[2].trim() });
      continue;
    }

    const row = TABLE_ROW_RE.exec(trimmed);
    if (row && (mode === 'table' || q.options.length === 0)) {
      mode = 'table';
      q.rows.push({ statement: row[1].trim(), answer: row[2].trim() });
      continue;
    }

    if (mode === 'table' && trimmed.includes('|') && !/^[-|:\s]+$/.test(trimmed)) {
      const cells = trimmed.replace(/^[-*•]\s*/, '').split('|').map((c) => c.trim()).filter(Boolean);
      if (cells.length >= 2) {
        q.rows.push({ statement: cells.slice(0, -1).join(' | '), answer: cells[cells.length - 1] });
        continue;
      }
    }

    if (mode === 'option' && q.options.length > 0 && trimmed) {
      q.options[q.options.length - 1].text += ` ${trimmed}`;
    } else if (trimmed || q.promptLines.length > 0) {
      mode = 'prompt';
      q.promptLines.push(rawLine);
    }
  }
  return q;
}

export function isDraftComplete(q: DraftQuestion): boolean {
  const prompt = q.promptLines.join('\n').trim();
  const explanation = q.explanationLines.join('\n').trim();
  if (!prompt || !explanation) return false;
  if (q.rows.length > 0) return true;
  if (q.options.length >= 4) return Boolean(q.keyRaw?.trim());
  if (q.options.length > 0) return false;
  return Boolean(q.keyRaw?.trim());
}

export function draftToRawQuestion(q: DraftQuestion, fallbackSubtest?: string): Record<string, unknown> {
  const prompt = q.promptLines.join('\n').trim();
  const explanation = q.explanationLines.join('\n').trim();
  const base: Record<string, unknown> = {
    subtest: q.subtest ?? fallbackSubtest,
    topic: q.topic,
    prompt,
    explanation,
  };
  if (q.passageId) {
    if (/^[A-Za-z0-9_-]{1,24}$/.test(q.passageId)) base.passageId = q.passageId;
    else base.bacaan = q.passageId;
  }

  if (q.rows.length > 0) {
    return {
      ...base,
      type: 'complex_table',
      columns: q.columns,
      rows: q.rows.map((r) => ({ statement: r.statement, answer: r.answer })),
    };
  }
  if (q.options.length > 0) {
    return {
      ...base,
      type: 'single_choice',
      options: q.options,
      correctKey: q.keyRaw,
    };
  }
  const acceptedAnswers = (q.keyRaw ?? '').split('|').map((s) => s.trim()).filter(Boolean);
  return {
    ...base,
    type: 'short_answer',
    acceptedAnswers,
    inputMode: q.inputMode === 'numeric' || q.inputMode === 'text' ? q.inputMode : undefined,
  };
}

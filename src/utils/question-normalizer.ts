import type { Passage, SubtestCode } from '../types/snbt';

const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'] as const;

const SUBTEST_NAME_MAP: Record<string, SubtestCode> = {
  pu: 'PU',
  'penalaran umum': 'PU',
  ppu: 'PPU',
  'pengetahuan & pemahaman umum': 'PPU',
  'pengetahuan dan pemahaman umum': 'PPU',
  pbm: 'PBM',
  'pemahaman bacaan & menulis': 'PBM',
  'pemahaman bacaan dan menulis': 'PBM',
  pk: 'PK',
  'pengetahuan kuantitatif': 'PK',
  lbi: 'LBI',
  'literasi dalam bahasa indonesia': 'LBI',
  'literasi bahasa indonesia': 'LBI',
  // TODO(Tahap 2): keep 'LIP' directly once SubtestCode in src/types/snbt.ts supports 'LIP'
  lip: 'LBI',
  'literasi ilmu pengetahuan': 'LBI',
  lbe: 'LBE',
  'literasi dalam bahasa inggris': 'LBE',
  'literasi bahasa inggris': 'LBE',
  pm: 'PM',
  'penalaran matematika': 'PM',
};

export const SUBTEST_DISPLAY_NAMES: Record<SubtestCode, string> = {
  PU: 'Penalaran Umum',
  PPU: 'Pengetahuan & Pemahaman Umum',
  PBM: 'Pemahaman Bacaan & Menulis',
  PK: 'Pengetahuan Kuantitatif',
  LBI: 'Literasi dalam Bahasa Indonesia',
  LBE: 'Literasi dalam Bahasa Inggris',
  PM: 'Penalaran Matematika',
};

export function isRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

export function pickNonEmptyString(...values: unknown[]): string | undefined {
  for (const val of values) {
    if (typeof val === 'string' && val.trim()) return val.trim();
  }
  return undefined;
}

export function normalizeSubtestCode(raw: unknown): SubtestCode | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return undefined;
  if (SUBTEST_NAME_MAP[cleaned]) return SUBTEST_NAME_MAP[cleaned];
  const upper = cleaned.toUpperCase();
  // TODO(Tahap 2): remove 'LIP' -> 'LBI' mapping once SubtestCode includes 'LIP'
  if (upper === 'LIP') return 'LBI';
  if (['PU', 'PPU', 'PBM', 'PK', 'LBI', 'LBE', 'PM'].includes(upper)) {
    return upper as SubtestCode;
  }
  return undefined;
}

function normalizeCorrectKey(raw: unknown): unknown {
  if (typeof raw === 'number' && raw >= 0 && raw <= 4) return OPTION_KEYS[Math.trunc(raw)];
  if (typeof raw !== 'string') return raw;
  const upper = raw.trim().toUpperCase();
  if (/^[A-E]$/.test(upper)) return upper;
  const prefixed = /^(?:OPSI|JAWABAN|KUNCI)?\s*\(?([A-E])\)?(?:[.):\s]|$)/.exec(upper);
  return prefixed ? prefixed[1] : raw.trim();
}

function stripOptionLabelPrefix(text: string, key: string): string {
  const re = new RegExp(`^\\(?${key}\\)?[.):]\\s+`, 'i');
  return text.replace(re, '').trim();
}

function normalizeOptions(rawOptions: unknown): unknown {
  if (isRecord(rawOptions)) {
    const entries = OPTION_KEYS.map((key) => {
      const val = rawOptions[key] ?? rawOptions[key.toLowerCase()];
      return typeof val === 'string' ? { key, text: val.trim() } : null;
    }).filter(Boolean);
    if (entries.length >= 4) return entries;
  }
  if (!Array.isArray(rawOptions)) return rawOptions;

  return rawOptions.map((item, idx) => {
    const fallbackKey = OPTION_KEYS[idx] ?? 'A';
    if (typeof item === 'string') {
      return { key: fallbackKey, text: stripOptionLabelPrefix(item, fallbackKey) };
    }
    if (!isRecord(item)) return item;
    const rawKey = pickNonEmptyString(item.key, item.label, item.id, fallbackKey) ?? fallbackKey;
    const keyMatch = /^([A-E])/i.exec(rawKey.trim());
    const key = (keyMatch ? keyMatch[1].toUpperCase() : fallbackKey) as string;
    const rawText = pickNonEmptyString(item.text, item.value, item.isi, item.label) ?? '';
    return { key, text: stripOptionLabelPrefix(rawText, key) };
  });
}

function normalizeColumnIndex(raw: unknown, columns: string[]): unknown {
  if (raw === 0 || raw === 1) return raw;
  if (raw === true) return 0;
  if (raw === false) return 1;
  if (typeof raw !== 'string') return raw;
  const low = raw.trim().toLowerCase();
  if (low === '0') return 0;
  if (low === '1') return 1;
  const col0 = columns[0]?.trim().toLowerCase();
  const col1 = columns[1]?.trim().toLowerCase();
  if (col0 && low === col0) return 0;
  if (col1 && low === col1) return 1;
  if (['true', 'benar', 'ya', 'fakta', 'memperkuat', 'sesuai', 'tepat'].includes(low)) return 0;
  if (['false', 'salah', 'tidak', 'opini', 'memperlemah', 'tidak sesuai'].includes(low)) return 1;
  return raw;
}

function normalizeComplexTable(q: Record<string, unknown>) {
  const rawCols = Array.isArray(q.columns ?? q.kolom) ? (q.columns ?? q.kolom) as unknown[] : [];
  const strCols = rawCols.map((c) => String(c ?? '').trim()).filter(Boolean);
  const columns = strCols.length >= 3 ? strCols.slice(-2) : strCols.length === 2 ? strCols : ['Benar', 'Salah'];
  q.columns = [columns[0], columns[1]];

  const rawRows = q.rows ?? q.pernyataan ?? q.statements ?? q.baris;
  if (!Array.isArray(rawRows)) return;
  q.rows = rawRows.map((row, idx) => {
    if (!isRecord(row)) return row;
    const r = { ...row };
    r.id = pickNonEmptyString(r.id) ?? `r-${idx + 1}`;
    r.statement = pickNonEmptyString(r.statement, r.pernyataan, r.text, r.soal) ?? '';
    const idxVal = r.correctColumnIndex ?? r.correct_column_index ?? r.correctIndex ?? r.answer ?? r.kunci ?? r.correct ?? r.jawaban;
    r.correctColumnIndex = normalizeColumnIndex(idxVal, columns);
    return r;
  });
}

function resolveQuestionType(q: Record<string, unknown>): string | undefined {
  const rawType = typeof q.type === 'string' ? q.type.trim().toLowerCase() : '';
  if (['single_choice', 'multiple_choice', 'mcq', 'pg', 'pilihan_ganda', 'singlechoice'].includes(rawType)) {
    return 'single_choice';
  }
  if (['complex_table', 'table', 'tabel', 'complextable', 'benar_salah', 'tabel_kompleks'].includes(rawType)) {
    return 'complex_table';
  }
  if (['short_answer', 'isian', 'isian_singkat', 'shortanswer', 'numeric'].includes(rawType)) {
    return 'short_answer';
  }
  if (q.options !== undefined || q.opsi !== undefined || q.pilihan !== undefined) return 'single_choice';
  if (q.rows !== undefined || q.pernyataan !== undefined || q.statements !== undefined || q.baris !== undefined) {
    return 'complex_table';
  }
  if (q.acceptedAnswers !== undefined || q.accepted_answers !== undefined || q.answers !== undefined) {
    return 'short_answer';
  }
  if (q.answer !== undefined || q.correctAnswer !== undefined || q.kunci !== undefined) return 'short_answer';
  return rawType || undefined;
}

export function normalizeQuestionObject(
  rawQ: unknown,
  fallbackSubtest: SubtestCode,
  passages: Passage[],
  passageMapByContent: Map<string, string>,
  nextId: () => string,
): Record<string, unknown> | unknown {
  if (!isRecord(rawQ)) return rawQ;
  const q: Record<string, unknown> = { ...rawQ };
  q.id = pickNonEmptyString(q.id) ?? nextId();

  const normSub = normalizeSubtestCode(q.subtest);
  if (normSub) q.subtest = normSub;
  else if (typeof q.subtest !== 'string' || !q.subtest.trim()) q.subtest = fallbackSubtest;

  const pid = pickNonEmptyString(q.passageId, q.passage_id);
  if (pid) q.passageId = pid;
  else delete q.passageId;

  const inlinePassage = pickNonEmptyString(q.passageText, q.bacaan, q.teksBacaan, q.wacana);
  if (inlinePassage && !q.passageId) {
    if (/^[A-Za-z0-9_-]{1,12}$/.test(inlinePassage) && passages.some((p) => p.id === inlinePassage)) {
      q.passageId = inlinePassage;
    } else {
      const key = inlinePassage.replace(/\s+/g, ' ').trim();
      let assigned = passageMapByContent.get(key);
      if (!assigned) {
        assigned = `p-${passages.length + 1}`;
        passages.push({ id: assigned, content: inlinePassage });
        passageMapByContent.set(key, assigned);
      }
      q.passageId = assigned;
    }
  }

  q.prompt = pickNonEmptyString(q.prompt, q.question, q.pertanyaan, q.soal, q.text) ?? '';
  q.explanation = pickNonEmptyString(q.explanation, q.pembahasan, q.solusi, q.penjelasan) ?? '';

  const resolvedType = resolveQuestionType(q);
  if (resolvedType) q.type = resolvedType;

  if (resolvedType === 'single_choice') {
    q.options = normalizeOptions(q.options ?? q.opsi ?? q.pilihan);
    q.correctKey = normalizeCorrectKey(
      q.correctKey ?? q.correct_key ?? q.answer ?? q.correctAnswer ?? q.correct_answer ?? q.kunci ?? q.jawaban,
    );
  } else if (resolvedType === 'complex_table') {
    normalizeComplexTable(q);
  } else if (resolvedType === 'short_answer') {
    const rawAns = q.acceptedAnswers ?? q.accepted_answers ?? q.answers ?? q.answer ?? q.correctAnswer ?? q.kunci ?? q.jawaban;
    const arr = Array.isArray(rawAns)
      ? rawAns.map((v) => String(v ?? '').trim()).filter(Boolean)
      : rawAns !== undefined && rawAns !== null && String(rawAns).trim()
        ? [String(rawAns).trim()]
        : [];
    q.acceptedAnswers = arr;
    if (!q.inputMode && arr.length > 0) {
      q.inputMode = arr.every((v) => /^-?\d+(?:[.,]\d+)?$/.test(v)) ? 'numeric' : 'text';
    }
  }

  return q;
}

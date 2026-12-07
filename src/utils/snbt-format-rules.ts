import type { SubtestCode } from '../types/snbt';
import { calculateSubtestDurationSeconds } from './pacing-benchmark.ts';
import { SUBTEST_BLUEPRINTS } from './snbt-subtest-rules.ts';

export interface SubtestAllocation {
  code: SubtestCode;
  name: string;
  questionCount: number;
  durationSeconds: number;
}

const LANGUAGE_SUBTESTS = new Set<SubtestCode>(['PPU', 'PBM', 'LBE']);
const QUANT_SUBTESTS = new Set<SubtestCode>(['PK', 'PM']);
const PU_QUANT_TOPICS = new Set<string>(['pu-inti-pola-bilangan', 'pu-hots-kuantitatif-aljabar']);

export function allocateSubtestSections(
  subtests: readonly SubtestCode[],
  totalQuestions: number,
): SubtestAllocation[] {
  const unique = Array.from(new Set(subtests));
  const targets: SubtestCode[] = unique.length > 0 ? unique : ['PK'];
  const total = Math.max(1, Math.trunc(totalQuestions));
  const base = Math.floor(total / targets.length);
  const rem = total % targets.length;

  return targets
    .map((code, idx) => {
      const questionCount = base + (idx < rem ? 1 : 0);
      return {
        code,
        name: SUBTEST_BLUEPRINTS[code].name,
        questionCount,
        durationSeconds:
          questionCount > 0 ? calculateSubtestDurationSeconds(code, questionCount) : 0,
      };
    })
    .filter((entry) => entry.questionCount > 0);
}

export function supportsShortAnswer(
  code: SubtestCode,
  lockedTopicId?: string,
  subBlockFocus?: string,
): boolean {
  if (lockedTopicId === 'pk-inti-kuantitas-pq' || lockedTopicId === 'pk-inti-kecukupan-data') {
    return false;
  }
  if (QUANT_SUBTESTS.has(code)) return true;
  if (code === 'PU') {
    if (lockedTopicId) return PU_QUANT_TOPICS.has(lockedTopicId);
    if (subBlockFocus) return /kuantitatif/i.test(subBlockFocus);
    return true;
  }
  return false;
}

export function buildSubtestAwareFormatRule(
  subtests: readonly SubtestCode[],
  includeMixedTypes: boolean,
  lockedTopicId?: string,
  subBlockFocus?: string,
): string {
  if (lockedTopicId === 'pk-inti-kuantitas-pq') {
    return 'Khusus topik Perbandingan Kuantitas P vs Q, gunakan tipe "single_choice" dengan TEPAT 4 opsi saling eksklusif A-D (A. P > Q, B. Q > P, C. P = Q, D. Informasi yang diberikan tidak cukup). DILARANG menambah opsi E yang tumpang tindih atau memaksa "short_answer".';
  }
  if (lockedTopicId === 'pk-inti-kecukupan-data') {
    return 'Khusus topik Kecukupan Data, gunakan tipe "single_choice" dengan 5 opsi baku A-E ((1) saja cukup; (2) saja cukup; bersama-sama cukup; masing-masing cukup; keduanya tidak cukup).';
  }
  if (!includeMixedTypes) {
    const pkNote = subtests.includes('PK')
      ? ' (khusus soal Perbandingan Kuantitas P vs Q di PK wajib tepat 4 opsi saling eksklusif A-D)'
      : '';
    return `Gunakan tipe "single_choice" dengan 5 opsi unik A-E untuk seluruh soal${pkNote}.`;
  }

  const rules: string[] = [];
  const langActive = subtests.filter((c) => LANGUAGE_SUBTESTS.has(c));
  const quantActive = subtests.filter((c) => QUANT_SUBTESTS.has(c));

  if (langActive.length > 0) {
    rules.push(
      `Subtes bahasa (${langActive.join(', ')}): gunakan mayoritas atau 100% "single_choice" (5 opsi A-E); DILARANG memaksa "short_answer", sedangkan "complex_table" 2 kolom bersifat opsional maksimal 1 soal bila sangat natural.`,
    );
  }
  if (subtests.includes('LBI')) {
    rules.push(
      'Subtes LBI: padukan "single_choice" (5 opsi A-E) dengan 1-2 "complex_table" (misal ["Benar","Salah"] atau ["Fakta","Opini"]), TANPA "short_answer".',
    );
  }
  if (subtests.includes('PU')) {
    const puShort = supportsShortAnswer('PU', lockedTopicId, subBlockFocus)
      ? 'dan "short_answer" numerik hanya untuk butir Penalaran Kuantitatif/deret (bukan soal bacaan/logika verbal)'
      : 'TANPA "short_answer" karena topik/fokus ini bersifat penalaran verbal/deduktif';
    rules.push(
      `Subtes PU: padukan "single_choice" (5 opsi A-E) dengan 1-2 "complex_table" (misal ["Memperkuat","Memperlemah"] atau ["Benar","Salah"]), ${puShort}.`,
    );
  }
  if (quantActive.length > 0) {
    const pqRule = quantActive.includes('PK')
      ? ' (khusus Perbandingan Kuantitas P vs Q di PK wajib 4 opsi saling eksklusif A-D)'
      : '';
    rules.push(
      `Subtes kuantitatif/matematika (${quantActive.join(', ')}): padukan proporsional "single_choice" 5 opsi A-E${pqRule}, "complex_table" 2 kolom, dan minimal 1 "short_answer" numerik eksak beserta variasi "acceptedAnswers".`,
    );
  }
  return rules.join(' ');
}

export function buildJsonStructureExample(
  packageId: string,
  allocations: readonly SubtestAllocation[],
  includeMixedTypes: boolean,
  lockedTopic?: { id: string; title: string },
  subBlockFocus?: string,
): string[] {
  const topicLabel = lockedTopic?.title ?? 'Nama topik';
  const lines: string[] = [
    '{',
    `  "id": "${packageId}",`,
    '  "title": "Judul paket ringkas & spesifik",',
    '  "description": "Deskripsi singkat 1 kalimat",',
    '  "version": "1.0.0",',
    '  "createdAt": "2026-01-01T00:00:00Z",',
    `  "passages": [{ "id": "${packageId}-p1", "title": "Judul wacana (opsional)", "content": "Tulis teks bacaan utuh lengkap (minimal 1-3 paragraf penuh dipisah \\\\n\\\\n, JANGAN placeholder)...", "source": "Sumber simulasi/adaptasi (opsional)" }],`,
    '  "subtests": [',
  ];

  let qNum = 1;
  allocations.forEach((alloc, idx) => {
    const isLastSec = idx === allocations.length - 1;
    const isPqLocked = lockedTopic?.id === 'pk-inti-kuantitas-pq';
    const optsJson = isPqLocked
      ? '[{ "key": "A", "text": "Kuantitas P lebih besar daripada Q" }, { "key": "B", "text": "Kuantitas Q lebih besar daripada P" }, { "key": "C", "text": "Kuantitas P sama dengan Q" }, { "key": "D", "text": "Informasi yang diberikan tidak cukup" }]'
      : '[{ "key": "A", "text": "..." }, { "key": "B", "text": "..." }, { "key": "C", "text": "..." }, { "key": "D", "text": "..." }, { "key": "E", "text": "..." }]';
    const allowTable = includeMixedTypes && !isPqLocked && lockedTopic?.id !== 'pk-inti-kecukupan-data' && !LANGUAGE_SUBTESTS.has(alloc.code) && alloc.questionCount >= 2;
    const allowShort = includeMixedTypes && supportsShortAnswer(alloc.code, lockedTopic?.id, subBlockFocus) && alloc.questionCount >= 3;

    const qExamples: string[] = [
      `      { "id": "${packageId}-q${qNum++}", "subtest": "${alloc.code}", "type": "single_choice", "topic": "${topicLabel}", "prompt": "...", "options": ${optsJson}, "correctKey": "A", "explanation": "Jawabannya A, karena ...\\\\n\\\\n1. Perhatikan bagian ...\\\\n\\\\n2. Dari sini kita dapat ...\\\\n\\\\nHati-hati, opsi B ini jebakan karena ..." }`,
    ];
    if (allowTable) {
      qExamples.push(
        `      { "id": "${packageId}-q${qNum++}", "subtest": "${alloc.code}", "type": "complex_table", "topic": "${topicLabel}", "prompt": "...", "columns": ["Benar", "Salah"], "rows": [{ "id": "r1", "statement": "...", "correctColumnIndex": 0 }], "explanation": "Urutan yang tepat adalah Benar - Salah, karena ...\\\\n\\\\n1. Pernyataan 1: ...\\\\n\\\\nHati-hati pada bagian ... karena ..." }`,
      );
    }
    if (allowShort) {
      qExamples.push(
        `      { "id": "${packageId}-q${qNum++}", "subtest": "${alloc.code}", "type": "short_answer", "topic": "${topicLabel}", "prompt": "...", "acceptedAnswers": ["12", "12,0", "12.0"], "inputMode": "numeric", "explanation": "Jawabannya 12, karena ...\\\\n\\\\n1. Kita susun persamaannya dulu: ...\\\\n\\\\n2. Jadi hasil akhirnya 12." }`,
      );
    }

    lines.push(
      '    {',
      `      "code": "${alloc.code}",`,
      `      "name": "${alloc.name}",`,
      `      "durationSeconds": ${alloc.durationSeconds},`,
      '      "questions": [',
      qExamples.join(',\n'),
      `      ] /* tepat ${alloc.questionCount} soal dengan subtest "${alloc.code}" */`,
      isLastSec ? '    }' : '    },',
    );
  });

  lines.push('  ]', '}');
  return lines;
}

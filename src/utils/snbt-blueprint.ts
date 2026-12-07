import { SYLLABUS_TOPICS } from '../data/syllabus/index.ts';
import type { SubtestCode } from '../types/snbt';
import {
  ANTI_AI_FLAW_GUARDRAILS,
  DIFFICULTY_GUIDE,
  STYLE_REFERENCE_MAX_CHARS,
  SUBTEST_BLUEPRINTS,
  type GeneratorDifficulty,
} from './snbt-subtest-rules.ts';

export type { GeneratorDifficulty };
export { STYLE_REFERENCE_MAX_CHARS };
export type GeneratorSourceType = 'topic' | 'youtube_url' | 'text' | 'file';
export type QuestionCountOption = 5 | 10 | 15 | 20;

export interface GeneratorConfig {
  sourceType: GeneratorSourceType;
  topicId: string;
  customNotes: string;
  youtubeUrl: string;
  sourceText: string;
  fileName?: string;
  subtests: SubtestCode[];
  questionCount: number;
  difficulty: GeneratorDifficulty;
  includeMixedTypes: boolean;
  randomizeAngle: boolean;
  seedSuffix: string;
  subBlockFocus?: string;
  styleReference?: string;
}

export function createSeedSuffix(): string {
  const timePart = Date.now().toString(36).slice(-3);
  const randPart = Math.random().toString(36).slice(2, 5);
  return `${timePart}${randPart}`;
}

export function createInitialGeneratorConfig(
  topicIdParam: string | null,
  subtestParam?: SubtestCode | null,
  focusParam?: string | null,
): GeneratorConfig {
  const byId = topicIdParam ? SYLLABUS_TOPICS.find((t) => t.id === topicIdParam) : undefined;
  let matched = byId;
  if (!matched && subtestParam) {
    const inSubtest = SYLLABUS_TOPICS.filter((t) => t.subtest === subtestParam);
    const focusLower = focusParam?.trim().toLowerCase() ?? '';
    matched =
      (focusLower
        ? inSubtest.find(
            (t) =>
              t.title.toLowerCase().includes(focusLower) ||
              focusLower.includes(t.title.toLowerCase()),
          )
        : undefined) ?? inSubtest[0];
  }
  const resolved = matched ?? SYLLABUS_TOPICS[0];
  const difficulty: GeneratorDifficulty = !byId
    ? 'utbk'
    : resolved.tier === 'fondasi'
      ? 'fondasi'
      : resolved.tier === 'hots'
        ? 'hots'
        : 'utbk';
  const focusNote = focusParam?.trim() ? `Fokus penguatan konsep: ${focusParam.trim()}` : '';
  return {
    sourceType: 'topic',
    topicId: resolved.id,
    customNotes: focusNote,
    youtubeUrl: '',
    sourceText: '',
    subtests: [subtestParam ?? resolved.subtest],
    questionCount: 5,
    difficulty,
    includeMixedTypes: true,
    randomizeAngle: true,
    seedSuffix: 's101',
    styleReference: '',
  };
}

function buildSourceBlock(config: GeneratorConfig): string {
  if (config.sourceType === 'topic') {
    const topic =
      SYLLABUS_TOPICS.find((item) => item.id === config.topicId) ?? SYLLABUS_TOPICS[0];
    const extra = config.customNotes.trim()
      ? `\nCatatan Pribadi Pengguna (jadikan fokus tambahan): ${config.customNotes.trim()}`
      : '';
    return [
      `Sumber Materi: Topik Silabus "${topic.title}" (${topic.subtest})`,
      `Ringkasan Konsep: ${topic.summary.replace(/\n+/g, ' ')}`,
      `Rumus/Pola Kunci: ${topic.keyFormulas.join(' | ')}`,
      `Jebakan Khas yang Patut Diuji: ${topic.commonTraps.join(' | ')}${extra}`,
    ].join('\n');
  }

  if (config.sourceType === 'youtube_url') {
    const url = config.youtubeUrl.trim() || '(URL belum diisi — gunakan materi inti subtes target)';
    const notes = config.customNotes.trim()
      ? `\nRangkuman/Transkrip Video dari Pengguna:\n${config.customNotes.trim()}`
      : '\nCatatan: Jika kamu memiliki akses analisis URL video YouTube publik di atas, ekstrak konsep intinya; jika tidak bisa mengakses tautan langsung, susun materi inti subtes target secara autentik.';
    return `Sumber Materi: Video YouTube Publik\nURL: ${url}${notes}`;
  }

  if (config.sourceType === 'file') {
    const name = config.fileName?.trim() || 'dokumen/foto materi terlampir';
    const focus = config.customNotes.trim()
      ? `\nCatatan Fokus Pengguna: ${config.customNotes.trim()}`
      : '';
    return `Sumber Materi: Lampiran PDF/Foto ("${name}")\nInstruksi: Baca isi dokumen atau foto catatan yang dilampirkan bersama prompt ini secara teliti, lalu jadikan konsep dan data di dalamnya sebagai bahan utama penyusunan soal SNBT.${focus}`;
  }

  const text = config.sourceText.trim();
  return text
    ? `Sumber Materi: Teks/Catatan Pengguna\n"""\n${text}\n"""`
    : 'Sumber Materi: Materi autentik UTBK-SNBT sesuai daftar subtes target.';
}

export function buildSnbtGeneratorPrompt(config: GeneratorConfig): string {
  const activeSubtests: SubtestCode[] =
    config.subtests.length > 0 ? config.subtests : ['PK'];
  const subtestSlug =
    activeSubtests.length === 1
      ? activeSubtests[0].toLowerCase()
      : `mix${activeSubtests.length}`;
  const cleanSeed = config.seedSuffix.replace(/[^a-z0-9]/gi, '').toLowerCase() || 's101';
  const packageId = `gen-${subtestSlug}-${config.difficulty}-${cleanSeed}`;
  const diff = DIFFICULTY_GUIDE[config.difficulty];

  const subtestLines = activeSubtests.map((code) => {
    const info = SUBTEST_BLUEPRINTS[code];
    return `- ${code} (${info.name}, estimasi ${info.secondsPerQuestion} dtk/soal): ${info.blueprint}`;
  });

  const formatRule = config.includeMixedTypes
    ? 'Campurkan secara proporsional 3 tipe soal: mayoritas "single_choice" (5 opsi A-E), minimal 1-2 "complex_table" (3-4 baris pernyataan dengan 2 kolom, misal ["Benar","Salah"] atau ["Memperkuat","Memperlemah"]), dan minimal 1 "short_answer" (isian singkat numerik/teks beserta semua variasi di "acceptedAnswers").'
    : 'Gunakan tipe "single_choice" dengan tepat 5 opsi unik A, B, C, D, dan E untuk seluruh soal.';

  const randomRule = config.randomizeAngle
    ? `Wajib acak sudut pandang, konteks cerita, dan himpunan angka (gunakan seed variasi "${cleanSeed}") agar soal segar dan tidak mengulang template buku latihan standar.`
    : 'Susun variasi konteks yang jelas dan tidak berulang antarsoal.';

  const subBlockLine = config.subBlockFocus?.trim()
    ? [`Fokus Sub-Blok Wajib: ${config.subBlockFocus.trim()} (seluruh soal dalam batch ini wajib menguji sub-blok tersebut secara mendalam).`]
    : [];

  const trimmedRef = config.styleReference?.trim().slice(0, STYLE_REFERENCE_MAX_CHARS) ?? '';
  const styleRefLines = trimmedRef
    ? [
        '',
        '=== ACUAN GAYA SOAL ASLI / FR (FEW-SHOT STYLE REFERENCE) ===',
        'Tiru kedalaman logika, kepadatan bacaan, gaya redaksi pertanyaan, dan kecanggihan pengecoh dari contoh acuan berikut. DILARANG KERAS menyalin angka, nama tokoh/objek, skenario cerita, atau kalimat aslinya — bangun soal 100% baru yang setara kualitasnya:',
        '"""',
        trimmedRef,
        '"""',
      ]
    : [];

  return [
    'Bertindaklah sebagai penyusun soal senior UTBK-SNBT (SNPMB 2026/2027). Buatkan 1 paket soal JSON terkalibrasi penuh untuk aplikasi latihan offline Karsa.',
    '',
    '=== SPESIFIKASI PAKET ===',
    `Total Soal: tepat ${config.questionCount} soal (bagi merata ke subtes target jika lebih dari 1 subtes).`,
    ...subBlockLine,
    `Level Kesulitan: ${diff.label} — ${diff.rules}`,
    `Format Soal: ${formatRule}`,
    `Variasi: ${randomRule}`,
    '',
    '=== SUMBER MATERI ===',
    buildSourceBlock(config),
    ...styleRefLines,
    '',
    '=== BLUEPRINT POLA KHAS SUBTES TARGET ===',
    ...subtestLines,
    '',
    '=== GUARDRAIL ANTI-CACAT AI (WAJIB PATUH) ===',
    ...ANTI_AI_FLAW_GUARDRAILS.map((rule, idx) => `${idx + 1}. ${rule}`),
    '',
    '=== KONTRAK SKEMA JSON KETAT (WAJIB PATUH 100%) ===',
    '1. Keluarkan HANYA 1 objek JSON mentah yang valid (tanpa teks pengantar atau penutup di luar JSON).',
    `2. Gunakan "id": "${packageId}", ID bacaan "${packageId}-p1", "${packageId}-p2", dst., dan ID soal unik "${packageId}-q1", "${packageId}-q2", dst. Pastikan setiap "question.subtest" sama persis dengan "section.code".`,
    '3. Gunakan delimiter "$...$" untuk rumus inline dan "$$...$$" untuk rumus blok (hindari "\\\\(...\\\\)" atau "\\\\[...\\\\]"), serta escape ganda seluruh backslash LaTeX di dalam string JSON (contoh: "$\\\\frac{x+1}{2}$", "$p \\\\implies q$", "$$x_p = -\\\\frac{b}{2a}$$").',
    '4. DILARANG memakai simbol backtick Markdown untuk kata biasa. Gunakan tanda kutip biasa atau cetak miring *kata*.',
    '5. Gaya bahasa "explanation" WAJIB terasa seperti mentor sebaya UTBK yang hangat, lugas, dan nyaman dibaca di layar HP 360px (bukan buku teks kaku): (a) langsung buka dengan 1 kalimat inti jawaban ("Jawabannya A, karena..." / "Hasil yang tepat adalah 12, karena..."), (b) gunakan bahasa lisan yang rapi dan kalimat aktif ("Perhatikan bagian...", "Kita masukkan angkanya dulu..."), (c) pecah langkah hitungan atau penalaran menjadi poin bernomor pendek ("1. ...", "2. ...") yang dipisah double newline (\\\\n\\\\n di dalam string JSON), (d) tutup dengan pengingat singkat jebakan soal ("Hati-hati, opsi D ini jebakan karena..."). Letakkan rumus panjang di baris sendiri dengan $$...$$, lalu verifikasi ulang hitungan agar "correctKey" / "correctColumnIndex" (0 atau 1) / "acceptedAnswers" 100% akurat.',
    '6. Isi "durationSeconds" tiap subtes sebagai bilangan bulat positif realistis (jumlah soal subtes dikali estimasi detik/soal).',
    '',
    'Struktur JSON wajib:',
    '{',
    `  "id": "${packageId}",`,
    '  "title": "Judul paket ringkas & spesifik",',
    '  "description": "Deskripsi singkat 1 kalimat",',
    '  "version": "1.0.0",',
    '  "createdAt": "2026-01-01T00:00:00Z",',
    '  "passages": [{ "id": "' + packageId + '-p1", "title": "Judul wacana (opsional)", "content": "Tulis teks bacaan utuh lengkap (minimal 1-3 paragraf penuh dipisah \\\\n\\\\n, JANGAN placeholder)...", "source": "Sumber (opsional)" }],',
    '  "subtests": [{',
    `    "code": "${activeSubtests[0]}",`,
    `    "name": "${SUBTEST_BLUEPRINTS[activeSubtests[0]].name}",`,
    `    "durationSeconds": ${config.questionCount * SUBTEST_BLUEPRINTS[activeSubtests[0]].secondsPerQuestion},`,
    '    "questions": [',
    `      { "id": "${packageId}-q1", "subtest": "${activeSubtests[0]}", "passageId": "${packageId}-p1", "type": "single_choice", "topic": "Nama topik", "prompt": "Berdasarkan Paragraf 1, ...", "options": [{ "key": "A", "text": "..." }, { "key": "B", "text": "..." }, { "key": "C", "text": "..." }, { "key": "D", "text": "..." }, { "key": "E", "text": "..." }], "correctKey": "A", "explanation": "Jawabannya A, karena ...\\\\n\\\\n1. Perhatikan bagian ...\\\\n\\\\n$$...$$\\\\n\\\\n2. Dari sini kita dapat ...\\\\n\\\\nHati-hati, opsi B ini jebakan karena ..." },`,
    `      { "id": "${packageId}-q2", "subtest": "${activeSubtests[0]}", "type": "complex_table", "topic": "Nama topik", "prompt": "...", "columns": ["Benar", "Salah"], "rows": [{ "id": "r1", "statement": "...", "correctColumnIndex": 0 }], "explanation": "Urutan yang tepat adalah Benar - Salah, karena ...\\\\n\\\\n1. Pernyataan 1: ...\\\\n\\\\n2. Pernyataan 2: ...\\\\n\\\\nHati-hati pada bagian ... karena ..." },`,
    `      { "id": "${packageId}-q3", "subtest": "${activeSubtests[0]}", "type": "short_answer", "topic": "Nama topik", "prompt": "...", "acceptedAnswers": ["12", "12,0", "12.0"], "inputMode": "numeric", "explanation": "Jawabannya 12, karena ...\\\\n\\\\n1. Kita susun persamaannya dulu: ...\\\\n\\\\n$$...$$\\\\n\\\\n2. Jadi hasil akhirnya 12." }`,
    '    ]',
    '  }]',
    '}',
  ].join('\n');
}

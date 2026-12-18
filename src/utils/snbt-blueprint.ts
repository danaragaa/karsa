import { SYLLABUS_TOPICS } from '../data/syllabus/index.ts';
import type { SubtestCode } from '../types/snbt';
import {
  allocateSubtestSections,
  buildJsonStructureExample,
  buildSubtestAwareFormatRule,
} from './snbt-format-rules.ts';
import {
  ANTI_AI_FLAW_GUARDRAILS,
  DIFFICULTY_GUIDE,
  STYLE_REFERENCE_MAX_CHARS,
  SUBTEST_BLUEPRINTS,
  type GeneratorDifficulty,
} from './snbt-subtest-rules.ts';

export { normalizeSubtestCode } from './subtest-code.ts';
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
      `Sumber Materi: Topik Silabus "${topic.title}" (id: ${topic.id}, subtes: ${topic.subtest})`,
      `ATURAN FOKUS TOPIK KETAT (WAJIB 100%): Seluruh ${config.questionCount} soal (100% butir soal dalam paket ini) WAJIB menguji kompetensi inti topik "${topic.title}". Variasikan konteks cerita, stimulus, dan angka agar segar, tetapi DILARANG KERAS melenceng ke topik/bab lain di luar "${topic.title}".`,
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
  const allocations = allocateSubtestSections(activeSubtests, config.questionCount);
  const subtestSlug =
    allocations.length === 1
      ? allocations[0].code.toLowerCase()
      : `mix${allocations.length}`;
  const cleanSeed = config.seedSuffix.replace(/[^a-z0-9]/gi, '').toLowerCase() || 's101';
  const packageId = `gen-${subtestSlug}-${config.difficulty}-${cleanSeed}`;
  const diff = DIFFICULTY_GUIDE[config.difficulty];
  const lockedTopic =
    config.sourceType === 'topic'
      ? (SYLLABUS_TOPICS.find((item) => item.id === config.topicId) ?? SYLLABUS_TOPICS[0])
      : undefined;

  const subtestLines = allocations.map(({ code }) => {
    const info = SUBTEST_BLUEPRINTS[code];
    const secLabel = Number.isInteger(info.secondsPerQuestion)
      ? String(info.secondsPerQuestion)
      : info.secondsPerQuestion.toFixed(1).replace('.', ',');
    return `- ${code} (${info.name}, patokan ${secLabel} dtk/soal): ${info.blueprint}`;
  });

  const allocationSummary = allocations
    .map((a) => `${a.code}: ${a.questionCount} soal (durationSeconds: ${a.durationSeconds})`)
    .join('; ');

  const formatRule = buildSubtestAwareFormatRule(
    allocations.map((a) => a.code),
    config.includeMixedTypes,
    lockedTopic?.id,
    config.subBlockFocus,
  );

  const randomRule = config.randomizeAngle
    ? `Wajib acak sudut pandang, konteks cerita, dan himpunan angka (gunakan seed variasi "${cleanSeed}") agar soal segar dan tidak mengulang template buku latihan standar.`
    : 'Susun variasi konteks yang jelas dan tidak berulang antarsoal.';

  const subBlockLine = config.subBlockFocus?.trim()
    ? [`Fokus Sub-Blok Wajib: ${config.subBlockFocus.trim()} (seluruh soal dalam batch ini wajib menguji sub-blok tersebut secara mendalam).`]
    : [];

  const topicBlueprintNote = lockedTopic
    ? [`Catatan: Karena topik "${lockedTopic.title}" dipilih, gunakan blueprint subtes di bawah HANYA sebagai standar gaya penulisan & kualitas pengecoh — cakupan materi 100% tetap dikunci pada "${lockedTopic.title}".`]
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
    'Bertindaklah sebagai penyusun soal senior UTBK-SNBT (kerangka resmi SNPMB 2027: 160 soal, 195 menit). Buatkan 1 paket soal JSON terkalibrasi penuh untuk aplikasi latihan offline Karsa.',
    '',
    '=== SPESIFIKASI PAKET ===',
    `Total Soal: tepat ${config.questionCount} soal. Pembagian Subtes Wajib (${allocations.length} objek terpisah di array "subtests"): ${allocationSummary}.`,
    ...subBlockLine,
    `Level Kesulitan: ${diff.label} — ${diff.rules}`,
    `Format Soal (Sadar-Subtes): ${formatRule}`,
    `Variasi: ${randomRule}`,
    '',
    '=== SUMBER MATERI ===',
    buildSourceBlock(config),
    ...styleRefLines,
    '',
    '=== BLUEPRINT POLA KHAS SUBTES TARGET ===',
    ...topicBlueprintNote,
    ...subtestLines,
    '',
    '=== GUARDRAIL ANTI-CACAT AI (WAJIB PATUH) ===',
    ...ANTI_AI_FLAW_GUARDRAILS.map((rule, idx) => `${idx + 1}. ${rule}`),
    '',
    '=== KONTRAK SKEMA JSON KETAT (WAJIB PATUH 100%) ===',
    '1. Keluarkan HANYA 1 objek JSON mentah yang valid (tanpa teks pengantar, komentar, atau penutup di luar JSON).',
    `2. Gunakan "id": "${packageId}", ID bacaan "${packageId}-p1", "${packageId}-p2", dst., dan ID soal unik "${packageId}-q1", "${packageId}-q2", dst. Pastikan setiap objek di array "subtests" memiliki "code", "durationSeconds", dan soal dengan "question.subtest" sama persis dengan "section.code".`,
    '3. Gunakan delimiter "$...$" untuk rumus inline dan "$$...$$" untuk rumus blok (hindari "\\\\(...\\\\)" atau "\\\\[...\\\\]"), serta escape ganda seluruh backslash LaTeX di dalam string JSON (contoh: "$\\\\frac{x+1}{2}$", "$p \\\\implies q$", "$$x_p = -\\\\frac{b}{2a}$$").',
    '4. DILARANG memakai simbol backtick Markdown untuk kata biasa. Gunakan tanda kutip biasa atau cetak miring *kata*.',
    '5. Gaya bahasa "explanation" WAJIB terasa seperti mentor sebaya UTBK yang hangat, lugas, dan nyaman dibaca di layar HP 360px (bukan buku teks kaku): (a) langsung buka dengan 1 kalimat inti jawaban ("Jawabannya A, karena..." / "Hasil yang tepat adalah 12, karena..."), (b) gunakan bahasa lisan yang rapi dan kalimat aktif ("Perhatikan bagian...", "Kita masukkan angkanya dulu..."), (c) pecah langkah hitungan atau penalaran menjadi poin bernomor pendek ("1. ...", "2. ...") yang dipisah double newline (\\\\n\\\\n di dalam string JSON), (d) tutup dengan pengingat singkat jebakan soal ("Hati-hati, opsi D ini jebakan karena..."). Letakkan rumus panjang di baris sendiri dengan $$...$$, lalu verifikasi ulang hitungan agar "correctKey" (wajib ada pada "options" soal) / "correctColumnIndex" (0 atau 1) / "acceptedAnswers" 100% akurat.',
    '6. Isi "durationSeconds" tiap subtes sesuai pembagian wajib di atas (estimasi acuan 2026 per subtes karena rincian durasi per subtes 2027 belum diumumkan terpisah — total resmi 2027 tetap 195 menit; misal PM = 127,5 dtk/soal → 2550 dtk untuk 20 soal).',
    '',
    'Struktur JSON wajib:',
    ...buildJsonStructureExample(packageId, allocations, config.includeMixedTypes, lockedTopic, config.subBlockFocus),
  ].join('\n');
}

import { SYLLABUS_TOPICS } from '../data/syllabus/index.ts';
import type { SubtestCode } from '../types/snbt';

export type GeneratorSourceType = 'topic' | 'youtube_url' | 'text' | 'file';
export type QuestionCountOption = 5 | 10 | 15 | 20;
export type GeneratorDifficulty = 'fondasi' | 'utbk' | 'hots';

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
}

const SUBTEST_BLUEPRINTS: Record<
  SubtestCode,
  { name: string; secondsPerQuestion: number; blueprint: string }
> = {
  PU: {
    name: 'Penalaran Umum',
    secondsPerQuestion: 60,
    blueprint:
      'Deduksi logika (implikasi, kontraposisi, silogisme berantai), penalaran induktif evaluasi argumen (memperkuat / memperlemah / tidak relevan pada tabel kompleks), pola deret angka/operator simbol, dan penalaran analitik urutan/jadwal.',
  },
  PPU: {
    name: 'Pengetahuan & Pemahaman Umum',
    secondsPerQuestion: 45,
    blueprint:
      'Sertakan wacana akademik ringkas di "passages" lalu rujuk via "passageId". Uji makna kontekstual, asosiasi/sinonim berdasar kalimat, kepaduan antarparagraf, sikap penulis, serta pola frasa setara atau dekoding bahasa buatan.',
  },
  PBM: {
    name: 'Pemahaman Bacaan & Menulis',
    secondsPerQuestion: 45,
    blueprint:
      'Sertakan wacana dengan kalimat bernomor (1), (2), ... di "passages". Uji inti kalimat (S-P), keparalelan bentuk, kehematan kata, ketepatan konjungsi intrakalimat vs antarkalimat, tanda koma, serta ejaan EYD V dan kata baku.',
  },
  PK: {
    name: 'Pengetahuan Kuantitatif',
    secondsPerQuestion: 90,
    blueprint:
      'WAJIB sertakan format khas PK UTBK: (a) Perbandingan Kuantitas P vs Q (5 opsi A-E unik: A. P > Q, B. Q > P, C. P = Q, D. Informasi yang diberikan tidak cukup untuk memutuskan salah satu dari tiga pilihan di atas, E. Hubungan spesifik seperti P = 2Q atau P + Q = 0) dan (b) Kecukupan Data Pernyataan (1) & (2) dengan 5 opsi baku UTBK (A: (1) saja cukup tapi (2) saja tidak cukup; B: (2) saja cukup tapi (1) saja tidak cukup; C: Dua pernyataan bersama-sama cukup, tetapi satu pernyataan saja tidak cukup; D: (1) saja cukup dan (2) saja cukup; E: (1) dan (2) tidak cukup).',
  },
  LBI: {
    name: 'Literasi dalam Bahasa Indonesia',
    secondsPerQuestion: 90,
    blueprint:
      'Sertakan bacaan panjang multi-paragraf (minimal 3 paragraf, boleh 2 teks singkat pembanding) di "passages" yang dirujuk via "passageId". Uji gagasan utama, fakta vs opini, inferensi berbasis bukti teks, evaluasi tabel klaim, dan sintesis.',
  },
  LBE: {
    name: 'Literasi dalam Bahasa Inggris',
    secondsPerQuestion: 90,
    blueprint:
      'Sertakan bacaan bahasa Inggris (artikel akademik atau multi-post online forum thread 4-5 komentator) di "passages" via "passageId". Soal dan opsi dalam bahasa Inggris, pembahasan boleh bahasa Indonesia. Uji main idea, vocabulary in context, author tone/purpose, paraphrase, dan inference.',
  },
  PM: {
    name: 'Penalaran Matematika',
    secondsPerQuestion: 135,
    blueprint:
      'Sertakan studi kasus kontekstual nyata (tabel data, tarif, jadwal, geometri ruang, peluang, atau optimasi) di "passages" untuk dipakai 2-4 soal terkait. Utamakan penalaran pemodelan matematika, cocok dipadukan dengan tabel kompleks dan isian singkat numerik.',
  },
};

const DIFFICULTY_GUIDE: Record<GeneratorDifficulty, { label: string; rules: string }> = {
  fondasi: {
    label: 'Fondasi (Belajar dari 0)',
    rules:
      'Level pemula untuk menguji pemahaman konsep dasar secara bertahap: fokus 1 konsep per soal, angka bersih, pengecoh menguji salah paham dasar, pembahasan ekstra jelas langkah demi langkah.',
  },
  utbk: {
    label: 'Standar UTBK-SNBT Asli',
    rules:
      'Setara tingkat kesulitan, kedalaman analisis, dan pola pengecoh resmi UTBK-SNBT. Hindari soal hafalan dangkal; wajib menuntut penalaran aktif.',
  },
  hots: {
    label: 'Hard (+1 Level di Atas UTBK)',
    rules:
      'Satu tingkat lebih sulit dari UTBK-SNBT asli: kombinasikan 2 konsep/syarat sekaligus, penalaran multi-langkah, kasus batas (bilangan negatif/pecahan/nol), dan pengecoh yang persis menargetkan kesalahan hitung atau logika paling sering terjadi.',
  },
};

export function createSeedSuffix(): string {
  const timePart = Date.now().toString(36).slice(-3);
  const randPart = Math.random().toString(36).slice(2, 5);
  return `${timePart}${randPart}`;
}

export function createInitialGeneratorConfig(topicIdParam: string | null): GeneratorConfig {
  const matched =
    (topicIdParam && SYLLABUS_TOPICS.find((t) => t.id === topicIdParam)) ||
    SYLLABUS_TOPICS[0];
  const difficulty: GeneratorDifficulty = !topicIdParam
    ? 'utbk'
    : matched.tier === 'fondasi'
      ? 'fondasi'
      : matched.tier === 'hots'
        ? 'hots'
        : 'utbk';
  return {
    sourceType: 'topic',
    topicId: matched.id,
    customNotes: '',
    youtubeUrl: '',
    sourceText: '',
    subtests: [matched.subtest],
    questionCount: 5,
    difficulty,
    includeMixedTypes: true,
    randomizeAngle: true,
    seedSuffix: 's101',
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
      : '\nCatatan: Jika kamu memiliki akses analisis URL video YouTube publik di atas, ekstrak konsep intinya; jika tidak bisa mengakses tautan langsung, beri tahu fokus materi berdasarkan judul/konteks subtes target secara autentik.';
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

  return [
    'Bertindaklah sebagai penyusun soal senior UTBK-SNBT (SNPMB). Buatkan 1 paket soal JSON terkalibrasi penuh untuk aplikasi latihan offline Karsa.',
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
    '',
    '=== BLUEPRINT POLA KHAS SUBTES TARGET ===',
    ...subtestLines,
    '',
    '=== KONTRAK SKEMA JSON KETAT (WAJIB PATUH 100%) ===',
    '1. Keluarkan HANYA 1 objek JSON mentah yang valid (tanpa teks pengantar atau penutup di luar JSON).',
    `2. Gunakan "id": "${packageId}", ID bacaan "${packageId}-p1", "${packageId}-p2", dst., dan ID soal unik "${packageId}-q1", "${packageId}-q2", dst. Pastikan setiap "question.subtest" sama persis dengan "section.code".`,
    '3. Di dalam string JSON, seluruh perintah LaTeX wajib di-escape ganda (contoh: "$\\\\frac{x+1}{2}$", "$p \\\\implies q$", "$$x_p = -\\\\frac{b}{2a}$$").',
    '4. DILARANG memakai simbol backtick Markdown untuk kata biasa. Gunakan tanda kutip biasa atau cetak miring *kata*.',
    '5. Format "explanation" WAJIB terstruktur dan lapang: pisahkan tiap bagian (**Langkah 1:**, **Langkah 2:**, **Kesimpulan:**, dan **Pengecoh:** untuk menjelaskan jebakan opsi salah) memakai double newline (\\\\n\\\\n di dalam string JSON). Letakkan rumus atau perhitungan kunci yang panjang di baris sendiri dengan $$...$$, lalu verifikasi ulang hitungan agar "correctKey" / "correctColumnIndex" (0 atau 1) / "acceptedAnswers" 100% akurat.',
    '6. Isi "durationSeconds" tiap subtes sebagai bilangan bulat positif realistis (jumlah soal subtes dikali estimasi detik/soal).',
    '',
    'Struktur JSON wajib:',
    '{',
    `  "id": "${packageId}",`,
    '  "title": "Judul paket ringkas & spesifik",',
    '  "description": "Deskripsi singkat 1 kalimat",',
    '  "version": "1.0.0",',
    '  "createdAt": "2026-01-01T00:00:00Z",',
    '  "passages": [{ "id": "' + packageId + '-p1", "title": "Opsional", "content": "Teks paragraf dipisah \\\\n\\\\n", "source": "Opsional" }],',
    '  "subtests": [{',
    `    "code": "${activeSubtests[0]}",`,
    `    "name": "${SUBTEST_BLUEPRINTS[activeSubtests[0]].name}",`,
    `    "durationSeconds": ${config.questionCount * SUBTEST_BLUEPRINTS[activeSubtests[0]].secondsPerQuestion},`,
    '    "questions": [',
      `      { "id": "${packageId}-q1", "subtest": "${activeSubtests[0]}", "type": "single_choice", "topic": "Nama topik", "prompt": "...", "options": [{ "key": "A", "text": "..." }, { "key": "B", "text": "..." }, { "key": "C", "text": "..." }, { "key": "D", "text": "..." }, { "key": "E", "text": "..." }], "correctKey": "A", "explanation": "**Langkah 1:** ...\\\\n\\\\n$$...$$\\\\n\\\\n**Kesimpulan:** ...\\\\n\\\\n**Pengecoh:** ..." },`,
      `      { "id": "${packageId}-q2", "subtest": "${activeSubtests[0]}", "type": "complex_table", "topic": "Nama topik", "prompt": "...", "columns": ["Benar", "Salah"], "rows": [{ "id": "r1", "statement": "...", "correctColumnIndex": 0 }], "explanation": "**Langkah 1:** ...\\\\n\\\\n**Kesimpulan:** ...\\\\n\\\\n**Pengecoh:** ..." },`,
      `      { "id": "${packageId}-q3", "subtest": "${activeSubtests[0]}", "type": "short_answer", "topic": "Nama topik", "prompt": "...", "acceptedAnswers": ["12", "12,0", "12.0"], "inputMode": "numeric", "explanation": "**Langkah 1:** ...\\\\n\\\\n**Kesimpulan:** ..." }`,
    '    ]',
    '  }]',
    '}',
  ].join('\n');
}

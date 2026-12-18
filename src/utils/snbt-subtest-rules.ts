import type { SubtestCode } from '../types/snbt';
import { SNPMB_TARGET_SECONDS_PER_QUESTION } from './pacing-benchmark.ts';

export type GeneratorDifficulty = 'fondasi' | 'utbk' | 'hots';

export const STYLE_REFERENCE_MAX_CHARS = 4000;

export const SUBTEST_BLUEPRINTS: Record<
  SubtestCode,
  { name: string; secondsPerQuestion: number; blueprint: string }
> = {
  PU: {
    name: 'Penalaran Umum',
    secondsPerQuestion: SNPMB_TARGET_SECONDS_PER_QUESTION.PU,
    blueprint:
      'Bedakan secara presisi redaksi modalitas kesimpulan: "pasti benar" (deduksi mutlak/kontraposisi/silogisme ekuivalen), "pasti salah" (kontradiksi langsung premis), "tidak dapat disimpulkan" (tidak disebut & tidak dibantah premis), dan "paling mungkin benar" (inferensi induktif paling didukung data teks tanpa memprediksi masa depan tanpa premis). Sertakan evaluasi argumen induktif (memperkuat/memperlemah pada tabel kompleks), pola deret/operator simbol, serta variasi isian singkat ("short_answer") aljabar 2 variabel khusus Penalaran Kuantitatif.',
  },
  PPU: {
    name: 'Pengetahuan & Pemahaman Umum',
    secondsPerQuestion: SNPMB_TARGET_SECONDS_PER_QUESTION.PPU,
    blueprint:
      'Sertakan wacana akademik padat di "passages" via "passageId". Uji makna kontekstual, pembentukan kata/afiksasi, kepaduan antarparagraf, sikap penulis, kesejajaran pola frasa (struktur sintaksis setara), serta pola latihan/rekonstruksi Bahasa Buatan (Bahasa Panda: dekoding morfem, afiksasi, dan urutan S-P-O kode).',
  },
  PBM: {
    name: 'Pemahaman Bacaan & Menulis',
    secondsPerQuestion: SNPMB_TARGET_SECONDS_PER_QUESTION.PBM,
    blueprint:
      'Sertakan wacana kalimat bernomor (1), (2), ... di "passages". Selaraskan dengan 3 pilar resmi SNPMB: (1) pemilihan gagasan (judul/inti kalimat S-P/simpulan), (2) penataan gagasan (kepaduan paragraf, konjungsi intrakalimat vs antarkalimat, keparalelan, dan penentuan letak kalimat sisipan yang logis), serta (3) perbaikan gagasan (eliminasi kata mubazir/pleonasme, ejaan EYD Edisi V untuk kapitalisasi turunan nama bangsa berimbuhan seperti "keindonesiaan" huruf kecil, kata gabung, kata serapan baku KBBI, dan tanda koma berdasarkan urutan klausa).',
  },
  PK: {
    name: 'Pengetahuan Kuantitatif',
    secondsPerQuestion: SNPMB_TARGET_SECONDS_PER_QUESTION.PK,
    blueprint:
      'Sertakan variasi "short_answer" (isian singkat numerik eksak) dan 2 format khas PK dengan uji kasus batas (bilangan negatif, 0, dan pecahan murni 0 < x < 1): (a) Perbandingan Kuantitas P vs Q WAJIB memakai TEPAT 4 opsi saling eksklusif (A. Kuantitas P lebih besar daripada Q, B. Kuantitas Q lebih besar daripada P, C. Kuantitas P sama dengan Q, D. Informasi yang diberikan tidak cukup untuk memutuskan hubungan P dan Q — DILARANG menambah opsi E yang tumpang tindih) dan (b) Kecukupan Data Pernyataan (1) & (2) dengan 5 opsi baku A-E ((1) saja cukup; (2) saja cukup; bersama-sama cukup; masing-masing cukup; keduanya tidak cukup).',
  },
  LIP: {
    name: 'Literasi Ilmu Pengetahuan',
    secondsPerQuestion: SNPMB_TARGET_SECONDS_PER_QUESTION.LIP,
    blueprint:
      'LIP (30 soal pada SNPMB 2027, menggantikan LBI; catatan: kisi-kisi rinci resmi LIP 2027 belum dirilis penuh). Fokus memahami, menalar, dan menilai teks ilmiah secara luas — mencakup sains & teknologi (Saintek: kesehatan, lingkungan, energi, biologi/fisika/kimia terapan) maupun sosial & humaniora (Soshum: ekonomi, sejarah, sosiogeografi, kebijakan publik) pada "passages" via "passageId". BUKAN hafalan rumus fisika atau tanggal sejarah; uji gagasan utama, fakta vs opini, rantai sebab-akibat berbasis bukti teks, evaluasi tabel klaim, dan sintesis dua bacaan.',
  },
  LBE: {
    name: 'Literasi Bahasa Inggris',
    secondsPerQuestion: SNPMB_TARGET_SECONDS_PER_QUESTION.LBE,
    blueprint:
      'Variasikan bacaan bahasa Inggris bertema saintek, sosial-humaniora, dan diskusi/ulasan komparatif (artikel akademik, dua teks pembanding, atau pola latihan utas forum daring 4-5 komentator) di "passages" via "passageId". Soal dan opsi dalam bahasa Inggris akademik, pembahasan boleh bahasa Indonesia. Uji main idea, vocabulary in context, author tone/purpose, paraphrase, dan inference.',
  },
  PM: {
    name: 'Penalaran Matematika',
    secondsPerQuestion: SNPMB_TARGET_SECONDS_PER_QUESTION.PM,
    blueprint:
      'WAJIB menyusun 1 "passage" skenario dunia nyata kaya data (tabel tarif/jadwal, denah geometri ruang, laju alir, peluang, atau optimasi) yang dipakai bersama oleh 3-4 soal beruntun (atau seluruh soal PM jika total < 3). Rangkaian soal wajib menguji siklus penuh Formulating (pemodelan matematis) -> Employing (eksekusi konsep/hitung) -> Interpreting & Evaluating (penafsiran kelayakan hasil pada konteks nyata), padukan dengan complex_table dan short_answer numerik.',
  },
};

export const DIFFICULTY_GUIDE: Record<GeneratorDifficulty, { label: string; rules: string }> = {
  fondasi: {
    label: 'Fondasi (Belajar dari 0)',
    rules:
      'Level pemula untuk menguji pemahaman konsep dasar secara bertahap: fokus 1 konsep per soal, angka bersih, pengecoh menguji salah paham dasar, pembahasan ekstra jelas langkah demi langkah.',
  },
  utbk: {
    label: 'Standar UTBK-SNBT',
    rules:
      'Setara tingkat kesulitan, kedalaman analisis, dan pola pengecoh UTBK-SNBT. Hindari soal hafalan dangkal; wajib menuntut penalaran aktif.',
  },
  hots: {
    label: 'Hard (+1 Level di Atas UTBK)',
    rules:
      'Satu tingkat lebih sulit dari UTBK-SNBT: kombinasikan 2 konsep/syarat sekaligus, penalaran multi-langkah, kasus batas (bilangan negatif/pecahan/nol), dan pengecoh yang persis menargetkan kesalahan hitung atau logika paling sering terjadi.',
  },
};

export const ANTI_AI_FLAW_GUARDRAILS: readonly string[] = [
  'Keseimbangan Opsi (Anti-Tebak Opsi Terpanjang): Panjang kata, struktur tata bahasa, dan tingkat detail seluruh opsi (5 opsi A-E, atau 4 opsi saling eksklusif A-D khusus Perbandingan Kuantitas P vs Q) WAJIB setara dan homogen. Dilarang membuat kunci jawaban benar tampak paling panjang atau satu-satunya yang memakai kata kualifikasi aman.',
  'Larangan Pembulatan Paksa: Rancang angka soal agar menghasilkan bilangan bulat, pecahan, atau desimal eksak yang bersih; bila hasil memerlukan pembulatan, wajib tuliskan aturan pembulatan secara eksplisit di dalam "prompt" soal (dilarang membulatkan diam-diam di pembahasan).',
  'ATURAN KONTEKS MUTLAK (ANTI-SOAL YATIM BACAAN): Setiap soal yang menyebut "paragraf", "teks", "bacaan", "wacana", "tabel", "grafik", "diagram", "kutipan", atau "kalimat (1)/(2)..." WAJIB memiliki field "passageId" yang persis cocok dengan salah satu "id" di array "passages" berisi teks bacaan utuh minimal 1-3 paragraf lengkap (atau memuat seluruh data/tabel secara mandiri lengkap di dalam "prompt"). DILARANG KERAS membuat soal yang merujuk bacaan tanpa "passageId", memakai placeholder seperti "[Teks bacaan di sini]", atau menulis "passage_id" (wajib camelCase "passageId").',
];

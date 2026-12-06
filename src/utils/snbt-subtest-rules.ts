import type { SubtestCode } from '../types/snbt';

export type GeneratorDifficulty = 'fondasi' | 'utbk' | 'hots';

export const STYLE_REFERENCE_MAX_CHARS = 4000;

export const SUBTEST_BLUEPRINTS: Record<
  SubtestCode,
  { name: string; secondsPerQuestion: number; blueprint: string }
> = {
  PU: {
    name: 'Penalaran Umum',
    secondsPerQuestion: 60,
    blueprint:
      'Bedakan secara presisi redaksi modalitas kesimpulan: "pasti benar" (deduksi mutlak/kontraposisi/silogisme ekuivalen), "paling mungkin benar" (inferensi induktif paling didukung data teks tanpa lompatan asumsi), dan "pasti salah" (kontradiksi langsung premis). Sertakan evaluasi argumen induktif (memperkuat/memperlemah pada tabel kompleks), pola deret/operator simbol, serta variasi isian singkat ("short_answer") aljabar 2 variabel untuk Penalaran Kuantitatif.',
  },
  PPU: {
    name: 'Pengetahuan & Pemahaman Umum',
    secondsPerQuestion: 45,
    blueprint:
      'Sertakan wacana akademik padat di "passages" via "passageId". Uji makna kontekstual, kepaduan antarparagraf, sikap penulis, kesejajaran pola frasa (struktur sintaksis setara), serta soal khas Bahasa Buatan / Bahasa Panda (dekoding morfem, afiksasi, dan urutan S-P-O kode).',
  },
  PBM: {
    name: 'Pemahaman Bacaan & Menulis',
    secondsPerQuestion: 75,
    blueprint:
      'Sertakan wacana kalimat bernomor (1), (2), ... di "passages". Selaraskan dengan 3 pilar resmi SNPMB: (1) pemilihan gagasan (judul/inti kalimat S-P/simpulan), (2) penataan gagasan (kepaduan paragraf, konjungsi intrakalimat vs antarkalimat, keparalelan, dan penentuan letak kalimat sisipan yang logis), serta (3) perbaikan gagasan (eliminasi kata mubazir/pleonasme, ejaan EYD V untuk kata gabung, kata serapan baku, dan tanda baca koma).',
  },
  PK: {
    name: 'Pengetahuan Kuantitatif',
    secondsPerQuestion: 60,
    blueprint:
      'Naikkan porsi "short_answer" (isian singkat numerik eksak). WAJIB sertakan 2 format khas PK UTBK dengan uji kasus batas (edge cases: bilangan negatif, 0, dan pecahan murni 0 < x < 1): (a) Perbandingan Kuantitas P vs Q (5 opsi unik: A. P > Q, B. Q > P, C. P = Q, D. Informasi tidak cukup untuk memutuskan, E. Relasi spesifik mis. P = 2Q) dan (b) Kecukupan Data Pernyataan (1) & (2) dengan 5 opsi baku UTBK ((1) saja cukup; (2) saja cukup; bersama-sama cukup; masing-masing cukup; keduanya tidak cukup).',
  },
  LBI: {
    name: 'Literasi dalam Bahasa Indonesia',
    secondsPerQuestion: 85,
    blueprint:
      'Prioritaskan wacana panjang multi-paragraf (minimal 3 paragraf) berbasis literasi ilmu pengetahuan (sains populer, biologi/fisika/kimia/lingkungan terapan, kesehatan, atau ekonomi-data) di samping teks opini/sastra pada "passages" via "passageId". Uji gagasan utama, fakta vs opini, inferensi sebab-akibat berbasis bukti teks, evaluasi tabel klaim, dan sintesis.',
  },
  LBE: {
    name: 'Literasi dalam Bahasa Inggris',
    secondsPerQuestion: 60,
    blueprint:
      'Variasikan bacaan bahasa Inggris bertema saintek, sosial-humaniora, dan forum/ulasan komparatif (artikel akademik, dua teks pembanding, atau multi-post online forum 4-5 komentator) di "passages" via "passageId". Soal dan opsi dalam bahasa Inggris akademik, pembahasan boleh bahasa Indonesia. Uji main idea, vocabulary in context, author tone/purpose, paraphrase, dan inference.',
  },
  PM: {
    name: 'Penalaran Matematika',
    secondsPerQuestion: 135,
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

export const ANTI_AI_FLAW_GUARDRAILS: readonly string[] = [
  'Keseimbangan Opsi A-E (Anti-Tebak Opsi Terpanjang): Panjang kata, struktur tata bahasa, dan tingkat detail kelima opsi A-E WAJIB setara dan homogen. Dilarang membuat kunci jawaban benar tampak paling panjang, paling lengkap, atau satu-satunya yang memakai kata kualifikasi aman.',
  'Larangan Pembulatan Paksa: Rancang angka soal agar menghasilkan bilangan bulat, pecahan, atau desimal eksak yang bersih; bila hasil memerlukan pembulatan, wajib tuliskan aturan pembulatan secara eksplisit di dalam "prompt" soal (dilarang membulatkan diam-diam di pembahasan).',
  'ATURAN KONTEKS MUTLAK (ANTI-SOAL YATIM BACAAN): Setiap soal yang menyebut "paragraf", "teks", "bacaan", "wacana", "tabel", "grafik", "diagram", "kutipan", atau "kalimat (1)/(2)..." WAJIB memiliki field "passageId" yang persis cocok dengan salah satu "id" di array "passages" berisi teks bacaan utuh minimal 1-3 paragraf lengkap (atau memuat seluruh data/tabel secara mandiri lengkap di dalam "prompt"). DILARANG KERAS membuat soal yang merujuk bacaan tanpa "passageId", memakai placeholder seperti "[Teks bacaan di sini]", atau menulis "passage_id" (wajib camelCase "passageId").',
];

import { HITUNG_ITEMS, INDO_ITEMS } from './learning-path-hitung-indo.ts';
import { buildLearningItem, type LearningItem, type TrackId } from './learning-path-types.ts';

export const PU_ITEMS: readonly LearningItem[] = [
  buildLearningItem({
    id: 'j3-01',
    track: 'pu',
    order: 1,
    category: 'Fundamental',
    rawTitle: '[AI] Pernyataan, Negasi (semua <-> ada), & Implikasi (p -> q)',
    weekIds: ['w1'],
    weekLabel: 'Minggu 1',
    fallbackSubtests: ['PU'],
  }),
  buildLearningItem({
    id: 'j3-02',
    track: 'pu',
    order: 2,
    category: 'Materi Utama',
    rawTitle: '[PU] Silogisme: Modus Ponens, Modus Tollens, dan Jebakan Kuantor',
    weekIds: ['w2'],
    weekLabel: 'Minggu 2',
    fallbackSubtests: ['PU'],
  }),
  buildLearningItem({
    id: 'j3-03',
    track: 'pu',
    order: 3,
    category: 'Materi Utama',
    rawTitle: '[PU] Penarikan Kesimpulan: Filosofi Payung dan Jenis Simpulan',
    weekIds: ['w3'],
    weekLabel: 'Minggu 3',
    fallbackSubtests: ['PU'],
  }),
  buildLearningItem({
    id: 'j3-04',
    track: 'pu',
    order: 4,
    category: 'Materi Utama',
    rawTitle: '[PU] Kesesuaian Pernyataan: Rumus SOP dan Alarm Kata Ekstrim',
    weekIds: ['w4'],
    weekLabel: 'Minggu 4',
    fallbackSubtests: ['PU'],
  }),
  buildLearningItem({
    id: 'j3-05',
    track: 'pu',
    order: 5,
    category: 'Materi Utama',
    rawTitle: '[PU] Pola Logika Teks -> [PU] Memperkuat Argumen',
    weekIds: ['w5'],
    weekLabel: 'Minggu 5',
    fallbackSubtests: ['PU'],
  }),
];

export const LBE_ITEMS: readonly LearningItem[] = [
  buildLearningItem({
    id: 'j4-01',
    track: 'lbe',
    order: 1,
    category: 'Fondasi',
    rawTitle: '[LBE] Reference: Pronoun Itu Nunjuk ke Siapa?',
    weekIds: ['w2'],
    weekLabel: 'Minggu 2',
    fallbackSubtests: ['LBE'],
  }),
  buildLearningItem({
    id: 'j4-02',
    track: 'lbe',
    order: 2,
    category: 'Fondasi',
    rawTitle: '[LBE] Vocabulary in Context: Tebak Arti Kata Tanpa Kamus',
    weekIds: ['w3'],
    weekLabel: 'Minggu 3',
    fallbackSubtests: ['LBE'],
  }),
  buildLearningItem({
    id: 'j4-03',
    track: 'lbe',
    order: 3,
    category: 'Materi Utama',
    rawTitle: '[LBE] Paraphrase -> [LBE] Detail Information',
    weekIds: ['w4'],
    weekLabel: 'Minggu 4',
    fallbackSubtests: ['LBE'],
  }),
  buildLearningItem({
    id: 'j4-04',
    track: 'lbe',
    order: 4,
    category: 'Materi Utama',
    rawTitle: '[LBE] Logical Flow -> [LBE] Sentence Insertion',
    weekIds: ['w5'],
    weekLabel: 'Minggu 5',
    fallbackSubtests: ['LBE'],
  }),
  buildLearningItem({
    id: 'j4-05',
    track: 'lbe',
    order: 5,
    category: 'Materi Utama',
    rawTitle: "[LBE] Summary -> [LBE] Author's Purpose -> [LBE] Tone & Attitude Penulis",
    weekIds: ['w6'],
    weekLabel: 'Minggu 6',
    fallbackSubtests: ['LBE'],
  }),
  buildLearningItem({
    id: 'j4-06',
    track: 'lbe',
    order: 6,
    category: 'Materi Utama',
    rawTitle: '[LBE] Scientific Passage: Strategi Baca Teks Ilmiah',
    weekIds: ['w7'],
    weekLabel: 'Minggu 7',
    fallbackSubtests: ['LBE'],
  }),
  buildLearningItem({
    id: 'j4-07',
    track: 'lbe',
    order: 7,
    category: 'Khas UTBK',
    rawTitle: '[AI] Perbandingan Dua Teks (Multi-Text Synthesis LBE)',
    weekIds: ['w8'],
    weekLabel: 'Minggu 8',
    fallbackSubtests: ['LBE'],
  }),
];

const ALL_SUBTESTS = ['PU', 'PPU', 'PBM', 'PK', 'LIP', 'LBE', 'PM'] as const;

export const AKHIR_ITEMS: readonly LearningItem[] = [
  buildLearningItem({
    id: 'j5-01',
    track: 'akhir',
    order: 1,
    category: 'Drilling & TO',
    rawTitle:
      'Drilling Soal Asli SNBT 2023-2026 (Acak Lintas Bab) + Try Out 1 (Petakan subtes terlemah di Error Log)',
    weekIds: ['w9-10'],
    weekLabel: 'Minggu 9–10',
    fallbackSubtests: [...ALL_SUBTESTS],
    forceSource: 'Drilling',
  }),
  buildLearningItem({
    id: 'j5-02',
    track: 'akhir',
    order: 2,
    category: 'Drilling & TO',
    rawTitle:
      'Drilling Soal Asli SNBT + Perbaikan Error Log + Try Out 2 (Tingkatkan akurasi soal sedang & mudah)',
    weekIds: ['w11-12'],
    weekLabel: 'Minggu 11–12',
    fallbackSubtests: [...ALL_SUBTESTS],
    forceSource: 'Drilling',
  }),
  buildLearningItem({
    id: 'j5-03',
    track: 'akhir',
    order: 3,
    category: 'Drilling & TO',
    rawTitle:
      'Simulasi Berwaktu (Timed Practice) + Try Out 3 & 4 (Latih strategi skip soal sulit & kecepatan skimming)',
    weekIds: ['w13-14'],
    weekLabel: 'Minggu 13–14',
    fallbackSubtests: [...ALL_SUBTESTS],
    forceSource: 'Drilling',
  }),
  buildLearningItem({
    id: 'j5-04',
    track: 'akhir',
    order: 4,
    category: 'Drilling & TO',
    rawTitle:
      'Try Out Rutin Mingguan + Review Ringan Error Log (Jaga stamina fokus & stabilitas skor)',
    weekIds: ['w15-h'],
    weekLabel: 'Minggu 15–H',
    fallbackSubtests: [...ALL_SUBTESTS],
    forceSource: 'Drilling',
  }),
];

export const LEARNING_PATH_ITEMS: readonly LearningItem[] = [
  ...HITUNG_ITEMS,
  ...INDO_ITEMS,
  ...PU_ITEMS,
  ...LBE_ITEMS,
  ...AKHIR_ITEMS,
];

export const ITEMS_BY_TRACK: Record<TrackId, readonly LearningItem[]> = {
  hitung: HITUNG_ITEMS,
  indo: INDO_ITEMS,
  pu: PU_ITEMS,
  lbe: LBE_ITEMS,
  akhir: AKHIR_ITEMS,
};

export const TOTAL_SUB_STEPS = LEARNING_PATH_ITEMS.reduce(
  (sum, item) => sum + item.subSteps.length,
  0,
);

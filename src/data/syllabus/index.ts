import type { SubtestCode } from '../../types/snbt';
import type { SyllabusTopic, TopicTier } from '../../types/study';
import { LITERASI_TOPICS } from './literasi.ts';
import { PK_TOPICS } from './pk.ts';
import { PM_TOPICS } from './pm.ts';
import { PU_TOPICS } from './pu.ts';
import { VERBAL_TOPICS } from './verbal.ts';

export const SYLLABUS_TOPICS: readonly SyllabusTopic[] = [
  ...PU_TOPICS,
  ...VERBAL_TOPICS,
  ...PK_TOPICS,
  ...LITERASI_TOPICS,
  ...PM_TOPICS,
];

export const SUBTEST_FILTER_LIST: readonly {
  code: SubtestCode;
  name: string;
}[] = [
  { code: 'PU', name: 'Penalaran Umum' },
  { code: 'PPU', name: 'Pengetahuan & Pemahaman Umum' },
  { code: 'PBM', name: 'Pemahaman Bacaan & Menulis' },
  { code: 'PK', name: 'Pengetahuan Kuantitatif' },
  { code: 'LBI', name: 'Literasi Bahasa Indonesia' },
  { code: 'LBE', name: 'Literasi Bahasa Inggris' },
  { code: 'PM', name: 'Penalaran Matematika' },
];

export const TIER_ORDER: readonly TopicTier[] = ['fondasi', 'inti', 'hots'];

export const TIER_META: Record<
  TopicTier,
  { label: string; badge: string; hint: string }
> = {
  fondasi: {
    label: 'Level 0: Fondasi',
    badge: 'Fondasi',
    hint: 'Konsep dasar wajib kuasai dari nol',
  },
  inti: {
    label: 'Inti UTBK',
    badge: 'Inti',
    hint: 'Format & pola soal paling sering keluar',
  },
  hots: {
    label: 'Pola HOTS',
    badge: 'HOTS',
    hint: 'Kombinasi konsep & jebakan tingkat lanjut',
  },
};

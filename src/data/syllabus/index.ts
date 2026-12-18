import type { SubtestCode } from '../../types/snbt';
import type { SyllabusTopic, TopicTier } from '../../types/study';
import { LBE_ADVANCED_TOPICS } from './lbe-advanced.ts';
import { LBE_CORE_TOPICS } from './lbe-core.ts';
import { LBI_ADVANCED_TOPICS } from './lbi-advanced.ts';
import { LBI_CORE_TOPICS } from './lbi-core.ts';
import { PBM_ADVANCED_TOPICS } from './pbm-advanced.ts';
import { PBM_CORE_TOPICS } from './pbm-core.ts';
import { PK_ADVANCED_TOPICS } from './pk-advanced.ts';
import { PK_CORE_TOPICS } from './pk-core.ts';
import { PK_EXTRA_TOPICS } from './pk-extra.ts';
import { PM_ADVANCED_TOPICS } from './pm-advanced.ts';
import { PM_CORE_TOPICS } from './pm-core.ts';
import { PM_EXTRA_TOPICS } from './pm-extra.ts';
import { PPU_ADVANCED_TOPICS } from './ppu-advanced.ts';
import { PPU_CORE_TOPICS } from './ppu-core.ts';
import { PU_ADVANCED_TOPICS } from './pu-advanced.ts';
import { PU_CORE_TOPICS } from './pu-core.ts';

export const SYLLABUS_TOPICS: readonly SyllabusTopic[] = [
  ...PU_CORE_TOPICS,
  ...PU_ADVANCED_TOPICS,
  ...PPU_CORE_TOPICS,
  ...PPU_ADVANCED_TOPICS,
  ...PBM_CORE_TOPICS,
  ...PBM_ADVANCED_TOPICS,
  ...PK_CORE_TOPICS,
  ...PK_EXTRA_TOPICS,
  ...PK_ADVANCED_TOPICS,
  ...LBI_CORE_TOPICS,
  ...LBI_ADVANCED_TOPICS,
  ...LBE_CORE_TOPICS,
  ...LBE_ADVANCED_TOPICS,
  ...PM_CORE_TOPICS,
  ...PM_EXTRA_TOPICS,
  ...PM_ADVANCED_TOPICS,
];

export const SUBTEST_FILTER_LIST: readonly {
  code: SubtestCode;
  name: string;
}[] = [
  { code: 'PU', name: 'Penalaran Umum' },
  { code: 'PPU', name: 'Pengetahuan & Pemahaman Umum' },
  { code: 'PBM', name: 'Pemahaman Bacaan & Menulis' },
  { code: 'PK', name: 'Pengetahuan Kuantitatif' },
  { code: 'LIP', name: 'Literasi Ilmu Pengetahuan (Sebelumnya LBI)' },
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
    hint: 'Kompetensi inti sesuai kerangka subtes SNBT',
  },
  hots: {
    label: 'Pola HOTS',
    badge: 'HOTS',
    hint: 'Kombinasi konsep & jebakan tingkat lanjut',
  },
};

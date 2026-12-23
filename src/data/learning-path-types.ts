export type TrackId = 'hitung' | 'indo' | 'pu' | 'lbe' | 'akhir';

export type LearningSubtestCode = 'PK' | 'PM' | 'PBM' | 'PPU' | 'LIP' | 'PU' | 'LBE';

export type LearningSourceBadge = 'AI Tutor' | 'Video Zypia' | 'Drilling';

export type LearningItemCategory =
  | 'Fundamental'
  | 'Fondasi'
  | 'Fondasi + Utama'
  | 'Materi Utama'
  | 'Pengayaan'
  | 'Khas UTBK'
  | 'Drilling & TO';

export interface LearningSubStep {
  id: string;
  title: string;
  sourceBadge: LearningSourceBadge;
  subtestCodes: LearningSubtestCode[];
  hasLegacyLbiNote: boolean;
}

export interface LearningItem {
  id: string;
  track: TrackId;
  order: number;
  category: LearningItemCategory;
  displayTitle: string;
  weekIds: string[];
  weekLabel: string;
  sourceBadges: LearningSourceBadge[];
  subtestCodes: LearningSubtestCode[];
  hasLegacyLbiNote: boolean;
  subSteps: LearningSubStep[];
}

export interface TrackMeta {
  id: TrackId;
  label: string;
  shortLabel: string;
  description: string;
}

export const TRACK_ORDER: readonly TrackId[] = ['hitung', 'indo', 'pu', 'lbe', 'akhir'];

export const TRACK_META: Record<TrackId, TrackMeta> = {
  hitung: {
    id: 'hitung',
    label: 'Hitung',
    shortLabel: 'Hitung',
    description: 'PK & PM — fondasi berhitung hingga pemodelan kontekstual',
  },
  indo: {
    id: 'indo',
    label: 'Bahasa Indonesia',
    shortLabel: 'B. Indo',
    description: 'PBM, PPU, & LIP — tata bahasa hingga sintesis dua teks',
  },
  pu: {
    id: 'pu',
    label: 'Logika PU',
    shortLabel: 'Logika PU',
    description: 'PU — negasi, silogisme, dan evaluasi argumen',
  },
  lbe: {
    id: 'lbe',
    label: 'Inggris LBE',
    shortLabel: 'Inggris LBE',
    description: 'LBE — referensi, parafrasa, hingga teks ilmiah',
  },
  akhir: {
    id: 'akhir',
    label: 'Drilling & TO',
    shortLabel: 'Drilling & TO',
    description: 'Fase akhir — soal asli SNBT, Error Log, & simulasi rutin',
  },
};

export interface RawLearningItemSpec {
  id: string;
  track: TrackId;
  order: number;
  category: LearningItemCategory;
  rawTitle: string;
  weekIds: string[];
  weekLabel: string;
  fallbackSubtests: LearningSubtestCode[];
  splitCommaTopics?: boolean;
  forceSource?: LearningSourceBadge;
}

const VALID_SUBTESTS = new Set<string>(['PK', 'PM', 'PBM', 'PPU', 'LIP', 'PU', 'LBE']);

function splitArrowsOutsideParens(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') depth += 1;
    else if (ch === ')' && depth > 0) depth -= 1;
    else if (depth === 0 && ch === '-' && text[i + 1] === '>') {
      const prev = text[i - 1];
      if (prev !== '<') {
        const piece = text.slice(start, i).trim();
        if (piece) parts.push(piece);
        start = i + 2;
        i += 1;
      }
    }
  }
  const tail = text.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

function parseTagPrefix(
  segment: string,
  fallbackSubtests: LearningSubtestCode[],
  forceSource?: LearningSourceBadge,
): {
  title: string;
  sourceBadge: LearningSourceBadge;
  subtestCodes: LearningSubtestCode[];
  hasLegacyLbiNote: boolean;
} {
  const match = /^\[([A-Za-z/]+)\]\s*(.+)$/.exec(segment.trim());
  if (!match) {
    const sourceBadge: LearningSourceBadge = forceSource ?? 'Drilling';
    const hasLegacyLbiNote = fallbackSubtests.includes('LIP');
    return {
      title: segment.trim(),
      sourceBadge,
      subtestCodes: [...fallbackSubtests],
      hasLegacyLbiNote,
    };
  }

  const rawTag = match[1].toUpperCase();
  const title = match[2].trim();
  if (rawTag === 'AI') {
    return {
      title,
      sourceBadge: forceSource ?? 'AI Tutor',
      subtestCodes: [...fallbackSubtests],
      hasLegacyLbiNote: fallbackSubtests.includes('LIP'),
    };
  }

  const codes: LearningSubtestCode[] = [];
  for (const part of rawTag.split('/')) {
    const normalized = part === 'LBI' ? 'LIP' : part;
    if (VALID_SUBTESTS.has(normalized) && !codes.includes(normalized as LearningSubtestCode)) {
      codes.push(normalized as LearningSubtestCode);
    }
  }
  const subtestCodes = codes.length > 0 ? codes : [...fallbackSubtests];
  return {
    title,
    sourceBadge: forceSource ?? 'Video Zypia',
    subtestCodes,
    hasLegacyLbiNote: subtestCodes.includes('LIP'),
  };
}

function splitCommaTopicList(text: string): string[] {
  const cleaned = text.replace(/,\s*&\s*/g, ', ').replace(/\s+&\s+/g, ', ');
  return cleaned
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function buildLearningItem(spec: RawLearningItemSpec): LearningItem {
  const subSteps: LearningSubStep[] = [];

  if (spec.splitCommaTopics) {
    const parsed = parseTagPrefix(spec.rawTitle, spec.fallbackSubtests, spec.forceSource);
    const topics = splitCommaTopicList(parsed.title);
    topics.forEach((topicTitle, idx) => {
      subSteps.push({
        id: `${spec.id}-s${idx + 1}`,
        title: topicTitle,
        sourceBadge: parsed.sourceBadge,
        subtestCodes: parsed.subtestCodes,
        hasLegacyLbiNote: parsed.hasLegacyLbiNote,
      });
    });
  } else {
    const segments = splitArrowsOutsideParens(spec.rawTitle);
    segments.forEach((seg, idx) => {
      const parsed = parseTagPrefix(seg, spec.fallbackSubtests, spec.forceSource);
      subSteps.push({
        id: `${spec.id}-s${idx + 1}`,
        title: parsed.title,
        sourceBadge: parsed.sourceBadge,
        subtestCodes: parsed.subtestCodes,
        hasLegacyLbiNote: parsed.hasLegacyLbiNote,
      });
    });
  }

  const subtestSet = new Set<LearningSubtestCode>();
  const sourceSet = new Set<LearningSourceBadge>();
  let hasLegacyLbiNote = false;
  for (const step of subSteps) {
    step.subtestCodes.forEach((c) => subtestSet.add(c));
    sourceSet.add(step.sourceBadge);
    if (step.hasLegacyLbiNote) hasLegacyLbiNote = true;
  }

  const displayTitle = spec.splitCommaTopics
    ? subSteps.map((s) => s.title).join(', ')
    : subSteps.map((s) => s.title).join(' → ');

  return {
    id: spec.id,
    track: spec.track,
    order: spec.order,
    category: spec.category,
    displayTitle,
    weekIds: spec.weekIds,
    weekLabel: spec.weekLabel,
    sourceBadges: Array.from(sourceSet),
    subtestCodes: Array.from(subtestSet),
    hasLegacyLbiNote,
    subSteps,
  };
}

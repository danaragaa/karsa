import {
  getBlockDateRange,
  getMilestoneBlockId,
  SCHEDULE_BLOCKS,
  SNPMB_2027_MILESTONES,
} from '../data/learning-path-schedule.ts';
import {
  TRACK_META,
  TRACK_ORDER,
  type LearningItem,
  type LearningSourceBadge,
  type LearningSubtestCode,
} from '../data/learning-path-types.ts';
import type { LearningPathState } from './learning-path-store.ts';

export type JourneyNodeKind = 'step' | 'milestone' | 'practice' | 'trophy';
export type JourneyNodeStatus = 'done' | 'active' | 'upcoming' | 'unlocked' | 'locked';

export interface JourneyNode {
  id: string;
  kind: JourneyNodeKind;
  status: JourneyNodeStatus;
  label: string;
  subtitle: string;
  offsetIndex: number;
  parentItemId?: string;
  subStepId?: string;
  sourceBadge?: LearningSourceBadge;
  subtestCodes?: LearningSubtestCode[];
  hasLegacyLbiNote?: boolean;
  targetSubtest?: LearningSubtestCode;
  focusTitle?: string;
  milestoneDateLabel?: string;
  milestoneNote?: string;
}

export interface JourneyChapter {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  checkedCount: number;
  totalCount: number;
  isComplete: boolean;
  isActiveWeek: boolean;
  dateLabel?: string;
  targetNote?: string;
  nodes: JourneyNode[];
}

function finalizeChapterClosers(
  chapterId: string,
  chapterTitle: string,
  targetSubtest: LearningSubtestCode,
  nodes: JourneyNode[],
  checkedCount: number,
  totalCount: number,
): JourneyNode[] {
  const isComplete = totalCount > 0 && checkedCount >= totalCount;
  const baseIndex = nodes.length;
  return [
    ...nodes,
    {
      id: `${chapterId}-practice`,
      kind: 'practice',
      status: isComplete ? 'done' : 'upcoming',
      label: 'Latihan Bab',
      subtitle: `Buat soal penguatan · ${targetSubtest}`,
      offsetIndex: baseIndex,
      targetSubtest,
      focusTitle: chapterTitle,
    },
    {
      id: `${chapterId}-trophy`,
      kind: 'trophy',
      status: isComplete ? 'unlocked' : 'locked',
      label: 'Piala Bab',
      subtitle: isComplete ? '100% tuntas — mantap!' : `Tuntaskan ${totalCount - checkedCount} langkah lagi`,
      offsetIndex: baseIndex + 1,
    },
  ];
}

function assignSingleActiveNode(chapters: JourneyChapter[], state: LearningPathState): void {
  let assigned = false;
  for (const chapter of chapters) {
    for (const node of chapter.nodes) {
      if (node.kind !== 'step' || !node.subStepId) continue;
      const checked = Boolean(state.subStepChecks[node.subStepId]?.checked);
      if (checked) {
        node.status = 'done';
      } else if (!assigned) {
        node.status = 'active';
        assigned = true;
      } else {
        node.status = 'upcoming';
      }
    }
  }
}

export function buildPathChapters(
  items: readonly LearningItem[],
  state: LearningPathState,
): JourneyChapter[] {
  const groups: Array<{ key: string; track: LearningItem['track']; category: string; items: LearningItem[] }> = [];
  const groupMap = new Map<string, (typeof groups)[number]>();

  const ordered = [...items].sort((a, b) => {
    const tDiff = TRACK_ORDER.indexOf(a.track) - TRACK_ORDER.indexOf(b.track);
    return tDiff !== 0 ? tDiff : a.order - b.order;
  });

  for (const item of ordered) {
    const key = `${item.track}::${item.category}`;
    let group = groupMap.get(key);
    if (!group) {
      group = { key, track: item.track, category: item.category, items: [] };
      groupMap.set(key, group);
      groups.push(group);
    }
    group.items.push(item);
  }

  const showTrackPrefix = new Set(groups.map((g) => g.track)).size > 1;
  const chapters: JourneyChapter[] = groups.map((group, idx) => {
    const chapterId = `path-${group.track}-${idx + 1}`;
    const nodes: JourneyNode[] = [];
    let checkedCount = 0;
    let totalCount = 0;

    for (const item of group.items) {
      for (const step of item.subSteps) {
        totalCount += 1;
        const checked = Boolean(state.subStepChecks[step.id]?.checked);
        if (checked) checkedCount += 1;
        nodes.push({
          id: `${chapterId}:${step.id}`,
          kind: 'step',
          status: checked ? 'done' : 'upcoming',
          label: step.title,
          subtitle: `${step.sourceBadge} · ${item.weekLabel}`,
          offsetIndex: nodes.length,
          parentItemId: item.id,
          subStepId: step.id,
          sourceBadge: step.sourceBadge,
          subtestCodes: step.subtestCodes,
          hasLegacyLbiNote: step.hasLegacyLbiNote,
        });
      }
    }

    const firstSubtest = group.items[0]?.subtestCodes[0] ?? 'PK';
    const title = showTrackPrefix
      ? `${TRACK_META[group.track].shortLabel} · ${group.category}`
      : group.category;
    const isComplete = totalCount > 0 && checkedCount >= totalCount;

    return {
      id: chapterId,
      badge: `BAB ${idx + 1}`,
      title,
      subtitle: `${checkedCount}/${totalCount} selesai`,
      checkedCount,
      totalCount,
      isComplete,
      isActiveWeek: false,
      nodes: finalizeChapterClosers(chapterId, title, firstSubtest, nodes, checkedCount, totalCount),
    };
  });

  assignSingleActiveNode(chapters, state);
  return chapters;
}

function formatWeekBadge(blockId: string): string {
  const match = /^w(\d+)/.exec(blockId);
  return match ? `M${match[1]}` : blockId.toUpperCase();
}

export function buildScheduleChapters(
  items: readonly LearningItem[],
  state: LearningPathState,
  activeBlockId: string,
): JourneyChapter[] {
  const chapters: JourneyChapter[] = SCHEDULE_BLOCKS.map((block) => {
    const dateRange = getBlockDateRange(block, state.startDate);
    const blockItems = items.filter((item) => item.weekIds.includes(block.id));
    const milestones = SNPMB_2027_MILESTONES.filter(
      (ms) => getMilestoneBlockId(ms, state.startDate) === block.id,
    );

    const nodes: JourneyNode[] = [];
    for (const ms of milestones) {
      nodes.push({
        id: `${block.id}:${ms.id}`,
        kind: 'milestone',
        status: 'upcoming',
        label: ms.title,
        subtitle: ms.dateLabel,
        offsetIndex: nodes.length,
        milestoneDateLabel: ms.dateLabel,
        milestoneNote: ms.note,
      });
    }

    let checkedCount = 0;
    let totalCount = 0;
    for (const item of blockItems) {
      for (const step of item.subSteps) {
        totalCount += 1;
        const checked = Boolean(state.subStepChecks[step.id]?.checked);
        if (checked) checkedCount += 1;
        nodes.push({
          id: `${block.id}:${step.id}`,
          kind: 'step',
          status: checked ? 'done' : 'upcoming',
          label: step.title,
          subtitle: `${step.sourceBadge} · ${TRACK_META[item.track].shortLabel}`,
          offsetIndex: nodes.length,
          parentItemId: item.id,
          subStepId: step.id,
          sourceBadge: step.sourceBadge,
          subtestCodes: step.subtestCodes,
          hasLegacyLbiNote: step.hasLegacyLbiNote,
        });
      }
    }

    const firstSubtest = blockItems[0]?.subtestCodes[0] ?? 'PU';
    const isComplete = totalCount > 0 && checkedCount >= totalCount;
    return {
      id: block.id,
      badge: formatWeekBadge(block.id),
      title: block.label,
      subtitle: `${checkedCount}/${totalCount} selesai`,
      checkedCount,
      totalCount,
      isComplete,
      isActiveWeek: block.id === activeBlockId,
      dateLabel: dateRange.label,
      targetNote: block.targetNote,
      nodes: finalizeChapterClosers(block.id, block.label, firstSubtest, nodes, checkedCount, totalCount),
    };
  });

  assignSingleActiveNode(chapters, state);
  return chapters;
}

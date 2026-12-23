import { ChevronRight, Link2, StickyNote } from 'lucide-react';
import { TRACK_META, type LearningItem } from '../../data/learning-path-types';
import type { ItemProgressSummary } from '../../utils/learning-path-planner';
import { resolveItemDisplayStatus } from '../../utils/learning-status-badge';

interface LearningItemCardProps {
  item: LearningItem;
  progress: ItemProgressSummary;
  hasNote: boolean;
  hasLink: boolean;
  onSelect: (itemId: string) => void;
}

export function LearningItemCard({
  item,
  progress,
  hasNote,
  hasLink,
  onSelect,
}: LearningItemCardProps) {
  const masteryBadge = resolveItemDisplayStatus(
    progress.mastery,
    progress.checked,
    progress.total,
  );
  const subtestLabel = item.subtestCodes.length >= 7 ? 'Semua Subtes' : item.subtestCodes.join(' · ');

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className="reading-surface w-full min-h-11 p-4 text-left flex flex-col gap-2.5 transition-transform active:scale-99"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span className="clay-inset px-2 py-0.5 rounded-lg text-[10px] font-bold text-(--text-primary)">
            {TRACK_META[item.track].shortLabel}
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-[#5D6BFF]/12 text-[10px] font-bold text-(--accent-primary)">
            {subtestLabel}
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-(--bg-canvas) text-[10px] font-semibold text-(--text-muted)">
            {item.category}
          </span>
          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${masteryBadge.className}`}>
            {masteryBadge.label}
          </span>
        </div>
        <ChevronRight size={16} strokeWidth={2} className="text-(--text-muted) shrink-0 mt-0.5" />
      </div>

      <h3 className="text-[14px] sm:text-[15px] font-semibold leading-snug text-(--text-primary) wrap-break-word">
        {item.displayTitle}
      </h3>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-(--text-muted)">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium">{item.sourceBadges.join(' · ')}</span>
          <span>·</span>
          <span>{item.weekLabel}</span>
          {hasNote && <StickyNote size={12} strokeWidth={2} className="text-(--accent-primary)" aria-label="Ada catatan Feynman" />}
          {hasLink && <Link2 size={12} strokeWidth={2} className="text-(--accent-primary)" aria-label="Ada tautan video" />}
        </div>
        <span className="font-semibold tabular-nums text-(--text-primary)">
          {progress.checked}/{progress.total} langkah
        </span>
      </div>

      <div className="h-1.5 w-full rounded-full bg-(--bg-canvas) overflow-hidden">
        <div
          className="h-full rounded-full bg-(--accent-primary) transition-all duration-300"
          style={{ width: `${progress.pct}%` }}
        />
      </div>
    </button>
  );
}

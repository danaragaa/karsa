import { ChevronRight, StickyNote } from 'lucide-react';
import type { SyllabusTopic, TopicMasteryStatus, TopicProgressRecord } from '../../types/study';

interface SyllabusTopicCardProps {
  topic: SyllabusTopic;
  record?: TopicProgressRecord;
  statusBadge: Record<TopicMasteryStatus, { label: string; className: string }>;
  onSelect: (topicId: string) => void;
}

export function SyllabusTopicCard({
  topic,
  record,
  statusBadge,
  onSelect,
}: SyllabusTopicCardProps) {
  const badge = statusBadge[record?.status ?? 'belum'];
  const hasNotes = Boolean(record?.personalNotes.trim());

  return (
    <button
      type="button"
      onClick={() => onSelect(topic.id)}
      className="reading-surface p-4 text-left flex items-center justify-between gap-3 transition-transform active:scale-99"
    >
      <div className="min-w-0 flex-1 flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <span className="clay-inset px-2 py-0.5 text-[11px] font-semibold text-[#1D2042] shrink-0">
            {topic.subtest}
          </span>
          <span className={`px-2 py-0.5 text-[11px] font-semibold shrink-0 ${badge.className}`}>
            {badge.label}
          </span>
          {hasNotes && (
            <span className="text-[#5D6BFF] inline-flex items-center" aria-label="Memiliki catatan pribadi">
              <StickyNote size={13} strokeWidth={2} />
            </span>
          )}
        </div>
        <h3 className="text-[15px] font-semibold leading-snug text-[#1D2042]">
          {topic.title}
        </h3>
        <p className="text-xs text-[#7B84A6] tabular-nums">
          {topic.keyFormulas.length} rumus kunci · {topic.commonTraps.length} jebakan umum
        </p>
      </div>
      <ChevronRight size={18} strokeWidth={1.75} className="text-[#7B84A6] shrink-0" />
    </button>
  );
}

import { ChevronRight, Search, StickyNote, X } from 'lucide-react';
import type { TopicMasteryStatus, TopicProgressRecord } from '../../types/study';
import type { SyllabusSearchHit } from '../../utils/syllabus-search';

interface SyllabusSearchBarProps {
  query: string;
  onQueryChange: (next: string) => void;
  hits: SyllabusSearchHit[];
  progressMap: Record<string, TopicProgressRecord>;
  statusBadge: Record<TopicMasteryStatus, { label: string; className: string }>;
  onSelectTopic: (topicId: string) => void;
}

export function SyllabusSearchBar({
  query,
  onQueryChange,
  hits,
  progressMap,
  statusBadge,
  onSelectTopic,
}: SyllabusSearchBarProps) {
  const trimmed = query.trim();

  return (
    <section className="flex flex-col gap-3" aria-label="Pencarian global silabus">
      <div className="clay-inset px-3.5 py-2.5 flex items-center gap-2.5">
        <Search size={16} strokeWidth={2} className="text-[#7B84A6] shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Cari topik, rumus, kontraposisi, kata gabung..."
          aria-label="Cari materi atau rumus di seluruh subtes"
          className="allow-select w-full bg-transparent text-sm text-[#1D2042] placeholder:text-[#7B84A6] focus:outline-none"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Bersihkan pencarian"
            className="clay-pill w-8 h-8 -mr-1 rounded-full flex items-center justify-center text-[#7B84A6] shrink-0"
          >
            <X size={13} strokeWidth={2.25} />
          </button>
        )}
      </div>

      {trimmed.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <p className="text-xs font-medium text-[#7B84A6] px-1 tabular-nums">
            {hits.length > 0
              ? `${hits.length} topik cocok di seluruh 7 subtes`
              : `Tidak ada topik cocok untuk "${trimmed}"`}
          </p>

          {hits.length === 0 ? (
            <div className="reading-surface p-4 text-center text-xs text-[#7B84A6]">
              Coba kata kunci lain seperti <span className="font-semibold text-[#1D2042]">kontraposisi</span>,{' '}
              <span className="font-semibold text-[#1D2042]">permutasi</span>,{' '}
              <span className="font-semibold text-[#1D2042]">kata gabung</span>, atau{' '}
              <span className="font-semibold text-[#1D2042]">angsuran</span>.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {hits.map(({ topic, matchField, snippet }) => {
                const rec = progressMap[topic.id];
                const badge = statusBadge[rec?.status ?? 'belum'];
                const hasNotes = Boolean(rec?.personalNotes.trim());

                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => onSelectTopic(topic.id)}
                    className="reading-surface p-3.5 text-left flex items-center justify-between gap-3 transition-transform active:scale-99"
                  >
                    <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="clay-inset px-2 py-0.5 text-[11px] font-semibold text-[#5D6BFF] shrink-0">
                          {topic.subtest}
                        </span>
                        <span className={`px-2 py-0.5 text-[11px] font-semibold shrink-0 ${badge.className}`}>
                          {badge.label}
                        </span>
                        <span className="text-[10.5px] font-semibold text-[#7B84A6]">
                          · {matchField}
                        </span>
                        {hasNotes && (
                          <span className="text-[#5D6BFF] inline-flex items-center" aria-label="Memiliki catatan pribadi">
                            <StickyNote size={12} strokeWidth={2} />
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold leading-snug text-[#1D2042]">
                        {topic.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#7B84A6] line-clamp-2">
                        {snippet}
                      </p>
                    </div>
                    <ChevronRight size={17} strokeWidth={1.75} className="text-[#7B84A6] shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

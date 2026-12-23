import { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { SUBTEST_FILTER_LIST, SYLLABUS_TOPICS, TIER_META, TIER_ORDER } from '../../data/syllabus';
import type { SubtestCode } from '../../types/snbt';
import type { TopicMasteryStatus, TopicProgressRecord } from '../../types/study';
import { searchSyllabusTopics } from '../../utils/syllabus-search';
import { SyllabusSearchBar } from './SyllabusSearchBar';
import { SyllabusTopicCard } from './SyllabusTopicCard';

const STATUS_BADGE: Record<TopicMasteryStatus, { label: string; className: string }> = {
  belum: { label: 'Belum', className: 'clay-inset text-[#7B84A6]' },
  paham: { label: 'Paham', className: 'clay-feedback-doubt rounded-xl' },
  lulus: { label: 'Lulus', className: 'clay-feedback-correct rounded-xl' },
};

interface QuickReferenceAccordionProps {
  progressMap: Record<string, TopicProgressRecord>;
  onSelectTopic: (topicId: string) => void;
}

export function QuickReferenceAccordion({
  progressMap,
  onSelectTopic,
}: QuickReferenceAccordionProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubtest, setSelectedSubtest] = useState<SubtestCode | 'ALL'>('ALL');

  const searchHits = useMemo(() => searchSyllabusTopics(searchQuery), [searchQuery]);
  const isSearching = searchQuery.trim().length > 0;
  const filteredTopics = useMemo(
    () =>
      selectedSubtest === 'ALL'
        ? SYLLABUS_TOPICS
        : SYLLABUS_TOPICS.filter((topic) => topic.subtest === selectedSubtest),
    [selectedSubtest],
  );

  return (
    <section className="clay-card rounded-3xl overflow-hidden" aria-label="Referensi cepat materi lama">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full min-h-11 p-4 flex items-center justify-between gap-3 text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="clay-inset w-9 h-9 rounded-2xl flex items-center justify-center text-(--accent-primary) shrink-0">
            <BookOpen size={17} strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-(--text-primary)">Referensi Cepat</h2>
            <p className="text-xs text-(--text-muted) wrap-break-word">
              Ringkasan &amp; rumus 51 topik silabus lama ({SYLLABUS_TOPICS.length} topik)
            </p>
          </div>
        </div>
        <span className="text-(--text-muted) shrink-0">
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4 flex flex-col gap-3.5">
          <SyllabusSearchBar
            query={searchQuery}
            onQueryChange={setSearchQuery}
            hits={searchHits}
            progressMap={progressMap}
            statusBadge={STATUS_BADGE}
            onSelectTopic={onSelectTopic}
          />

          {!isSearching && (
            <>
              <div
                className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 px-1 -my-2 -mx-1"
                role="tablist"
                aria-label="Filter subtes referensi cepat"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedSubtest === 'ALL'}
                  onClick={() => setSelectedSubtest('ALL')}
                  className={`min-h-11 px-3 rounded-xl text-xs font-semibold shrink-0 ${
                    selectedSubtest === 'ALL' ? 'clay-pill-accent text-white' : 'clay-pill text-(--text-primary)'
                  }`}
                >
                  Semua ({SYLLABUS_TOPICS.length})
                </button>
                {SUBTEST_FILTER_LIST.map(({ code, name }) => (
                  <button
                    key={code}
                    type="button"
                    role="tab"
                    title={name}
                    aria-selected={selectedSubtest === code}
                    onClick={() => setSelectedSubtest(code)}
                    className={`min-h-11 px-3 rounded-xl text-xs font-semibold shrink-0 ${
                      selectedSubtest === code ? 'clay-pill-accent text-white' : 'clay-pill text-(--text-primary)'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              {selectedSubtest === 'LIP' && (
                <p className="reading-surface px-3.5 py-2.5 text-xs text-(--text-muted) leading-relaxed">
                  <strong className="text-(--text-primary)">LIP (Literasi Ilmu Pengetahuan · ex-LBI):</strong> Fokus penalaran teks ilmiah Saintek &amp; Soshum.
                </p>
              )}

              <div className="flex flex-col gap-4">
                {TIER_ORDER.map((tier) => {
                  const tierTopics = filteredTopics.filter((topic) => topic.tier === tier);
                  if (tierTopics.length === 0) return null;
                  return (
                    <div key={tier} className="flex flex-col gap-2">
                      <div className="flex items-baseline justify-between gap-2 px-1">
                        <h3 className="text-xs font-bold text-(--text-primary)">{TIER_META[tier].label}</h3>
                        <span className="text-[11px] text-(--text-muted)">{TIER_META[tier].hint}</span>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-2.5">
                        {tierTopics.map((topic) => (
                          <SyllabusTopicCard
                            key={topic.id}
                            topic={topic}
                            record={progressMap[topic.id]}
                            statusBadge={STATUS_BADGE}
                            onSelect={onSelectTopic}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}

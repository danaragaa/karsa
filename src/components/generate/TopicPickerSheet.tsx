import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import {
  SUBTEST_FILTER_LIST,
  SYLLABUS_TOPICS,
  TIER_META,
} from '../../data/syllabus';
import { useHardwareBackHandler } from '../../hooks/useAndroidBridge';
import type { SubtestCode } from '../../types/snbt';
import { BottomSheet } from '../clay/BottomSheet';

interface TopicPickerSheetProps {
  selectedTopicId: string;
  onSelect: (topicId: string) => void;
  onClose: () => void;
}

export function TopicPickerSheet({
  selectedTopicId,
  onSelect,
  onClose,
}: TopicPickerSheetProps) {
  const [query, setQuery] = useState('');
  const [subtestFilter, setSubtestFilter] = useState<SubtestCode | 'ALL'>('ALL');

  useHardwareBackHandler(true, onClose);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SYLLABUS_TOPICS.filter((topic) => {
      if (subtestFilter !== 'ALL' && topic.subtest !== subtestFilter) return false;
      if (!q) return true;
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.subtest.toLowerCase().includes(q) ||
        TIER_META[topic.tier].label.toLowerCase().includes(q)
      );
    });
  }, [query, subtestFilter]);

  return (
    <BottomSheet
      ariaLabel="Pilih topik silabus"
      title="Pilih Topik Materi"
      subtitle={`${SYLLABUS_TOPICS.length} topik lintas 7 subtes SNBT`}
      desktopSize="lg"
      onClose={onClose}
    >
      <div className="clay-inset px-3.5 py-2.5 flex items-center gap-2.5">
        <Search size={16} strokeWidth={2} className="text-[#7B84A6] shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama topik atau subtes..."
          aria-label="Cari topik silabus"
          className="allow-select w-full bg-transparent text-sm text-[#1D2042] placeholder:text-[#7B84A6] focus:outline-none"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Bersihkan pencarian topik"
            className="clay-pill w-8 h-8 -mr-1 rounded-full flex items-center justify-center text-[#7B84A6] shrink-0"
          >
            <X size={13} strokeWidth={2.25} />
          </button>
        )}
      </div>

      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-2 px-2 py-2.5 -my-1.5"
        role="tablist"
        aria-label="Filter subtes topik"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subtestFilter === 'ALL'}
          onClick={() => setSubtestFilter('ALL')}
          className={`px-3 py-2 text-xs font-semibold shrink-0 ${
            subtestFilter === 'ALL'
              ? 'clay-pill-accent text-white'
              : 'clay-pill text-[#1D2042]'
          }`}
        >
          Semua
        </button>
        {SUBTEST_FILTER_LIST.map(({ code }) => (
          <button
            key={code}
            type="button"
            role="tab"
            aria-selected={subtestFilter === code}
            onClick={() => setSubtestFilter(code)}
            className={`px-3 py-2 text-xs font-semibold shrink-0 ${
              subtestFilter === code
                ? 'clay-pill-accent text-white'
                : 'clay-pill text-[#1D2042]'
            }`}
          >
            {code}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5 lg:grid lg:grid-cols-2 lg:gap-2.5 max-h-[48dvh] min-h-36 flex-1 overflow-y-auto -mx-2 px-2 pt-1.5 pb-3">
        {filteredTopics.length === 0 ? (
          <p className="reading-surface p-4 text-center text-xs text-[#7B84A6]">
            Tidak ada topik yang cocok dengan pencarianmu.
          </p>
        ) : (
          filteredTopics.map((topic) => {
            const isSelected = topic.id === selectedTopicId;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  onSelect(topic.id);
                  onClose();
                }}
                className={`w-full rounded-[22px] p-3.5 text-left flex items-center justify-between gap-3 active:scale-99 transition-transform ${
                  isSelected ? 'clay-option-selected' : 'reading-surface'
                }`}
              >
                <div className="min-w-0 flex-1 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="clay-inset px-2 py-0.5 text-[11px] font-semibold text-[#5D6BFF] shrink-0">
                      {topic.subtest}
                    </span>
                    <span className="text-[11px] font-medium text-[#7B84A6]">
                      {TIER_META[topic.tier].badge}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-[#1D2042] leading-snug">
                    {topic.title}
                  </span>
                </div>
                {isSelected && (
                  <span className="w-7 h-7 rounded-full clay-pill-accent text-white flex items-center justify-center shrink-0">
                    <Check size={14} strokeWidth={2.5} />
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </BottomSheet>
  );
}

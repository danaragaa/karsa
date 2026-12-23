import { useMemo, useState } from 'react';
import { LEARNING_PATH_ITEMS } from '../../data/learning-path-pu-lbe-akhir';
import { TRACK_META, TRACK_ORDER, type TrackId } from '../../data/learning-path-types';
import type { TopicProgressRecord } from '../../types/study';
import { buildPathChapters } from '../../utils/learning-journey-builder';
import { getItemProgress, type TrackProgressSummary } from '../../utils/learning-path-planner';
import type { LearningPathState } from '../../utils/learning-path-store';
import type { LearningViewMode } from '../../utils/learning-view-prefs';
import { JourneyChapterView } from './JourneyChapterView';
import { LearningItemCard } from './LearningItemCard';
import { LearningViewToggle } from './LearningViewToggle';
import { QuickReferenceAccordion } from './QuickReferenceAccordion';

interface LearningPathTabProps {
  state: LearningPathState;
  viewMode: LearningViewMode;
  onChangeViewMode: (mode: LearningViewMode) => void;
  byTrack: TrackProgressSummary[];
  syllabusProgress: Record<string, TopicProgressRecord>;
  onSelectItem: (itemId: string) => void;
  onOpenStep: (parentItemId: string, subStepId: string) => void;
  onPracticeChapter: (subtest: string, focusTitle: string) => void;
  onSelectSyllabusTopic: (topicId: string) => void;
}

export function LearningPathTab({
  state,
  viewMode,
  onChangeViewMode,
  byTrack,
  syllabusProgress,
  onSelectItem,
  onOpenStep,
  onPracticeChapter,
  onSelectSyllabusTopic,
}: LearningPathTabProps) {
  const [selectedTrack, setSelectedTrack] = useState<TrackId | 'all'>('all');

  const filteredItems = useMemo(
    () =>
      selectedTrack === 'all'
        ? LEARNING_PATH_ITEMS
        : LEARNING_PATH_ITEMS.filter((i) => i.track === selectedTrack),
    [selectedTrack],
  );
  const journeyChapters = useMemo(
    () => buildPathChapters(filteredItems, state),
    [filteredItems, state],
  );

  return (
    <div className="flex flex-col gap-4">
      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-3 px-2 -my-3 -mx-2"
        role="tablist"
        aria-label="Filter jalur belajar"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedTrack === 'all'}
          onClick={() => setSelectedTrack('all')}
          className={`min-h-11 px-3.5 rounded-2xl text-xs font-bold shrink-0 tabular-nums ${
            selectedTrack === 'all' ? 'clay-pill-accent text-white' : 'clay-pill text-(--text-primary)'
          }`}
        >
          Semua ({LEARNING_PATH_ITEMS.length})
        </button>
        {TRACK_ORDER.map((track) => (
          <button
            key={track}
            type="button"
            role="tab"
            aria-selected={selectedTrack === track}
            onClick={() => setSelectedTrack(track)}
            className={`min-h-11 px-3.5 rounded-2xl text-xs font-bold shrink-0 ${
              selectedTrack === track ? 'clay-pill-accent text-white' : 'clay-pill text-(--text-primary)'
            }`}
          >
            {TRACK_META[track].shortLabel}
          </button>
        ))}
      </div>

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5" aria-label="Progres per jalur">
        {byTrack.map((entry) => (
          <button
            key={entry.track}
            type="button"
            onClick={() => setSelectedTrack(entry.track)}
            className={`min-h-11 p-3 rounded-2xl text-left flex flex-col gap-1.5 ${
              selectedTrack === entry.track ? 'clay-option-selected' : 'clay-card'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-bold text-(--text-primary) truncate">
                {TRACK_META[entry.track].shortLabel}
              </span>
              <span className="text-[11px] font-bold text-(--accent-primary) tabular-nums shrink-0">
                {entry.pct}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-(--bg-canvas) overflow-hidden">
              <div
                className="h-full rounded-full bg-(--accent-primary) transition-all duration-300"
                style={{ width: `${entry.pct}%` }}
              />
            </div>
            <span className="text-[10px] text-(--text-muted) tabular-nums">
              {entry.checked}/{entry.total} sub-langkah
            </span>
          </button>
        ))}
      </section>

      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-xs font-bold text-(--text-muted)">
          {viewMode === 'journey'
            ? `${journeyChapters.length} bab perjalanan`
            : `${filteredItems.length} materi`}
        </span>
        <LearningViewToggle mode={viewMode} onChange={onChangeViewMode} />
      </div>

      {viewMode === 'journey' ? (
        <JourneyChapterView
          chapters={journeyChapters}
          onOpenStep={onOpenStep}
          onPracticeChapter={onPracticeChapter}
        />
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-3" aria-label="Daftar materi jalur belajar">
          {filteredItems.map((item) => (
            <LearningItemCard
              key={item.id}
              item={item}
              progress={getItemProgress(item, state)}
              hasNote={Boolean(state.feynmanNotes[item.id]?.text.trim())}
              hasLink={Boolean(state.customLinks[item.id]?.url.trim())}
              onSelect={onSelectItem}
            />
          ))}
        </section>
      )}

      <QuickReferenceAccordion
        progressMap={syllabusProgress}
        onSelectTopic={onSelectSyllabusTopic}
      />
    </div>
  );
}

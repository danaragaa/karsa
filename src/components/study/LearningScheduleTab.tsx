import { useMemo, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronUp, Flag } from 'lucide-react';
import { LEARNING_PATH_ITEMS } from '../../data/learning-path-pu-lbe-akhir';
import {
  getBlockDateRange,
  getMilestoneBlockId,
  SCHEDULE_BLOCKS,
  SNPMB_2027_MILESTONES,
} from '../../data/learning-path-schedule';
import { buildScheduleChapters } from '../../utils/learning-journey-builder';
import { getItemProgress } from '../../utils/learning-path-planner';
import type { LearningPathState } from '../../utils/learning-path-store';
import type { LearningViewMode } from '../../utils/learning-view-prefs';
import { JourneyChapterView } from './JourneyChapterView';
import { LearningItemCard } from './LearningItemCard';
import { LearningViewToggle } from './LearningViewToggle';

interface LearningScheduleTabProps {
  state: LearningPathState;
  viewMode: LearningViewMode;
  onChangeViewMode: (mode: LearningViewMode) => void;
  activeBlockId: string;
  onSelectItem: (itemId: string) => void;
  onOpenStep: (parentItemId: string, subStepId: string) => void;
  onPracticeChapter: (subtest: string, focusTitle: string) => void;
  onOpenStartDate: () => void;
}

export function LearningScheduleTab({
  state,
  viewMode,
  onChangeViewMode,
  activeBlockId,
  onSelectItem,
  onOpenStep,
  onPracticeChapter,
  onOpenStartDate,
}: LearningScheduleTabProps) {
  const [expandedId, setExpandedId] = useState<string | null>(activeBlockId);
  const scheduleChapters = useMemo(
    () => buildScheduleChapters(LEARNING_PATH_ITEMS, state, activeBlockId),
    [state, activeBlockId],
  );

  const postExamMilestones = SNPMB_2027_MILESTONES.filter(
    (ms) => getMilestoneBlockId(ms, state.startDate) === null,
  );

  return (
    <div className="flex flex-col gap-3.5">
      <div className="clay-card rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-(--text-primary)">Kalender 17 Minggu UTBK 2027</h2>
          <p className="text-xs text-(--text-muted) tabular-nums mt-0.5">
            Tanggal mulai: {state.startDate} · target pelaksanaan 20–29 Apr 2027
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenStartDate}
          className="clay-btn min-h-11 px-3.5 rounded-2xl text-xs font-bold text-(--accent-primary) inline-flex items-center gap-1.5 shrink-0"
        >
          <CalendarDays size={15} strokeWidth={2} />
          <span>Ubah Mulai</span>
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-xs font-bold text-(--text-muted)">
          {viewMode === 'journey' ? 'Peta mingguan M1–M15' : 'Daftar blok minggu'}
        </span>
        <LearningViewToggle mode={viewMode} onChange={onChangeViewMode} />
      </div>

      {viewMode === 'journey' ? (
        <JourneyChapterView
          chapters={scheduleChapters}
          collapsible
          defaultOpenIds={[activeBlockId]}
          onOpenStep={onOpenStep}
          onPracticeChapter={onPracticeChapter}
        />
      ) : (
        SCHEDULE_BLOCKS.map((block) => {
        const isActive = block.id === activeBlockId;
        const isExpanded = expandedId === block.id;
        const dateRange = getBlockDateRange(block, state.startDate);
        const blockItems = LEARNING_PATH_ITEMS.filter((item) => item.weekIds.includes(block.id));
        const milestones = SNPMB_2027_MILESTONES.filter(
          (ms) => getMilestoneBlockId(ms, state.startDate) === block.id,
        );

        let checked = 0;
        let total = 0;
        for (const item of blockItems) {
          const p = getItemProgress(item, state);
          checked += p.checked;
          total += p.total;
        }

        return (
          <section
            key={block.id}
            className={`rounded-3xl overflow-hidden ${isActive ? 'clay-option-selected' : 'clay-card'}`}
          >
            <button
              type="button"
              aria-expanded={isExpanded}
              onClick={() => setExpandedId(isExpanded ? null : block.id)}
              className="w-full min-h-11 p-4 flex items-center justify-between gap-3 text-left"
            >
              <div className="min-w-0 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-(--text-primary)">{block.label}</span>
                  <span className="text-[11px] font-medium text-(--text-muted) tabular-nums">
                    {dateRange.label}
                  </span>
                  {isActive && (
                    <span className="px-2 py-0.5 rounded-full bg-(--accent-primary) text-white text-[10px] font-bold">
                      Aktif
                    </span>
                  )}
                </div>
                <p className="text-xs text-(--text-muted) wrap-break-word">
                  {block.phaseLabel}
                  {block.targetNote ? ` · ${block.targetNote}` : ''}
                  {total > 0 ? ` · ${checked}/${total} langkah` : ''}
                </p>
              </div>
              <span className="text-(--text-muted) shrink-0">
                {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </span>
            </button>

            {isExpanded && (
              <div className="px-4 pb-4 flex flex-col gap-2.5">
                {milestones.map((ms) => (
                  <div
                    key={ms.id}
                    className="rounded-2xl p-3 border border-(--fb-doubt-border) bg-(--fb-doubt-bg) text-(--fb-doubt-text) flex items-start gap-2.5"
                  >
                    <Flag size={15} strokeWidth={2.2} className="shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold wrap-break-word">
                        SNPMB 2027 · {ms.title} ({ms.dateLabel})
                      </p>
                      <p className="text-[11px] leading-relaxed mt-0.5 opacity-90 wrap-break-word">
                        {ms.note}
                      </p>
                    </div>
                  </div>
                ))}

                {blockItems.length > 0 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                    {blockItems.map((item) => (
                      <LearningItemCard
                        key={`${block.id}-${item.id}`}
                        item={item}
                        progress={getItemProgress(item, state)}
                        hasNote={Boolean(state.feynmanNotes[item.id]?.text.trim())}
                        hasLink={Boolean(state.customLinks[item.id]?.url.trim())}
                        onSelect={onSelectItem}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })
      )}

      {postExamMilestones.length > 0 && (
        <section className="clay-card rounded-3xl p-4 flex flex-col gap-2.5">
          <h3 className="text-sm font-bold text-(--text-primary)">Agenda Resmi Pasca-UTBK 2027</h3>
          {postExamMilestones.map((ms) => (
            <div key={ms.id} className="reading-surface p-3 rounded-2xl flex items-start gap-2.5">
              <Flag size={15} strokeWidth={2} className="text-(--accent-primary) shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-(--text-primary) wrap-break-word">
                  {ms.title} · {ms.dateLabel}
                </p>
                <p className="text-[11px] text-(--text-muted) leading-relaxed mt-0.5 wrap-break-word">
                  {ms.note}
                </p>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

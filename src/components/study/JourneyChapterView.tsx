import { useState } from 'react';
import { ChevronDown, ChevronUp, Trophy } from 'lucide-react';
import type { JourneyChapter } from '../../utils/learning-journey-builder';
import { JourneyPathCanvas } from './JourneyPathCanvas';

interface JourneyChapterViewProps {
  chapters: readonly JourneyChapter[];
  collapsible?: boolean;
  defaultOpenIds?: string[];
  onOpenStep: (parentItemId: string, subStepId: string) => void;
  onPracticeChapter: (subtest: string, focusTitle: string) => void;
}

export function JourneyChapterView({
  chapters,
  collapsible = false,
  defaultOpenIds,
  onOpenStep,
  onPracticeChapter,
}: JourneyChapterViewProps) {
  const [openSet, setOpenSet] = useState<Set<string>>(
    () => new Set(defaultOpenIds ?? chapters.map((c) => c.id)),
  );

  const toggleChapter = (id: string) => {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {chapters.map((chapter) => {
        const isOpen = !collapsible || openSet.has(chapter.id);

        return (
          <section
            key={chapter.id}
            className="flex flex-col"
            aria-label={`${chapter.badge} ${chapter.title}`}
          >
            {collapsible ? (
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleChapter(chapter.id)}
                className={`min-h-11 rounded-3xl p-3.5 flex items-center justify-between gap-3 text-left ${
                  chapter.isActiveWeek ? 'clay-option-selected' : 'clay-card'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="clay-accent min-w-12 h-11 px-2.5 rounded-2xl text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {chapter.badge}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-sm font-bold text-(--text-primary) wrap-break-word">
                        {chapter.title}
                      </h3>
                      {chapter.isActiveWeek && (
                        <span className="px-2 py-0.5 rounded-full bg-(--accent-primary) text-white text-[10px] font-bold">
                          Aktif
                        </span>
                      )}
                      {chapter.isComplete && (
                        <Trophy size={13} className="text-(--fb-doubt-text) shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-(--text-muted) tabular-nums wrap-break-word mt-0.5">
                      {chapter.subtitle}
                      {chapter.dateLabel ? ` · ${chapter.dateLabel}` : ''}
                    </p>
                  </div>
                </div>
                <span className="text-(--text-muted) shrink-0">
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </span>
              </button>
            ) : (
              <header className="clay-card rounded-3xl p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="clay-accent min-w-14 h-11 px-2.5 rounded-2xl text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {chapter.badge}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-(--text-primary) wrap-break-word">
                      {chapter.title}
                    </h3>
                    <p className="text-[11px] text-(--text-muted) tabular-nums mt-0.5">
                      {chapter.subtitle}
                      {chapter.targetNote ? ` · ${chapter.targetNote}` : ''}
                    </p>
                  </div>
                </div>
                {chapter.isComplete && (
                  <span className="w-9 h-9 rounded-2xl bg-(--fb-doubt-bg) border border-(--fb-doubt-border) text-(--fb-doubt-text) flex items-center justify-center shrink-0">
                    <Trophy size={16} strokeWidth={2.2} />
                  </span>
                )}
              </header>
            )}

            {isOpen && (
              <div className="px-1 mt-3">
                {chapter.targetNote && collapsible && (
                  <p className="text-[11px] font-semibold text-(--accent-primary) px-2 pb-1">
                    {chapter.targetNote}
                  </p>
                )}
                <JourneyPathCanvas
                  nodes={chapter.nodes}
                  onOpenStep={onOpenStep}
                  onPracticeChapter={onPracticeChapter}
                />
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

import { Bell, Check, Flame, RotateCcw, Sparkles } from 'lucide-react';
import type { SnpmbMilestone } from '../../data/learning-path-schedule';
import { TRACK_META, type LearningItem } from '../../data/learning-path-types';
import type { DailyQueueResult } from '../../utils/learning-path-planner';
import type { CapacityMode, LearningPathState } from '../../utils/learning-path-store';

interface LearningTodayTabProps {
  state: LearningPathState;
  queue: DailyQueueResult;
  highlightedMilestones: Array<{
    milestone: SnpmbMilestone;
    state: 'active' | 'upcoming';
    daysLeft: number;
  }>;
  dueReviews: LearningItem[];
  onChangeCapacity: (mode: CapacityMode) => void;
  onToggleSubStep: (subStepId: string) => void;
  onOpenItem: (itemId: string) => void;
  onStartAtomic: () => void;
}

const CAPACITY_OPTIONS: readonly { mode: CapacityMode; label: string; hint: string }[] = [
  { mode: 'light', label: 'Ringan', hint: '10–15m' },
  { mode: 'standard', label: 'Standar', hint: '45–60m' },
  { mode: 'full', label: 'Fokus', hint: '90–105m' },
];

export function LearningTodayTab({
  state,
  queue,
  highlightedMilestones,
  dueReviews,
  onChangeCapacity,
  onToggleSubStep,
  onOpenItem,
  onStartAtomic,
}: LearningTodayTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <section className="clay-card rounded-3xl p-4 flex flex-col gap-3" aria-label="Mode kapasitas belajar">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-(--text-primary)">Kapasitas Hari Ini</h2>
          <span className="text-[11px] font-medium text-(--text-muted)">
            Fleksibel · tanpa kunci hari
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {CAPACITY_OPTIONS.map((opt) => {
            const active = state.capacityMode === opt.mode;
            return (
              <button
                key={opt.mode}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeCapacity(opt.mode)}
                className={`min-h-11 px-2 py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-center ${
                  active ? 'clay-pill-accent text-white' : 'clay-btn text-(--text-primary)'
                }`}
              >
                <span className="text-xs font-bold leading-none">{opt.label}</span>
                <span className={`text-[10px] leading-none ${active ? 'text-white/85' : 'text-(--text-muted)'}`}>
                  {opt.hint}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {highlightedMilestones.length > 0 && (
        <section className="flex flex-col gap-2" aria-label="Pengingat jadwal resmi SNPMB 2027">
          {highlightedMilestones.map(({ milestone, state: msState, daysLeft }) => (
            <div
              key={milestone.id}
              className="rounded-3xl p-3.5 border border-(--fb-doubt-border) bg-(--fb-doubt-bg) text-(--fb-doubt-text) flex items-start gap-2.5"
            >
              <Bell size={16} strokeWidth={2} className="shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-bold wrap-break-word">
                  {msState === 'active'
                    ? `Sedang Berlangsung · ${milestone.title}`
                    : `${daysLeft} hari lagi · ${milestone.title}`}
                </p>
                <p className="text-[11px] leading-relaxed mt-0.5 opacity-90 wrap-break-word">
                  {milestone.dateLabel} — {milestone.note}
                </p>
              </div>
            </div>
          ))}
        </section>
      )}

      {dueReviews.length > 0 && (
        <section
          className="clay-card rounded-3xl p-4 flex flex-col gap-2.5"
          aria-label="Pengingat ulang materi"
        >
          <div className="flex items-center gap-2 text-(--accent-primary)">
            <RotateCcw size={15} strokeWidth={2.2} />
            <h2 className="text-xs font-bold">Waktunya Ulang ({dueReviews.length} topik)</h2>
          </div>
          <p className="text-xs text-(--text-muted) leading-relaxed">
            Topik berstatus Belajar yang sudah &ge; 7 hari lalu — cukup cek singkat agar ingatan tetap kuat.
          </p>
          <div className="flex flex-wrap gap-2">
            {dueReviews.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenItem(item.id)}
                className="clay-btn min-h-11 px-3 py-1.5 rounded-2xl text-xs font-semibold text-(--text-primary) text-left wrap-break-word"
              >
                {item.subtestCodes.join('/')} · {item.subSteps[0]?.title ?? item.displayTitle}
              </button>
            ))}
          </div>
        </section>
      )}

      {(state.capacityMode === 'light' || queue.entries.length === 0) && (
        <section className="clay-card rounded-3xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="clay-inset w-10 h-10 rounded-2xl flex items-center justify-center text-(--accent-primary) shrink-0">
              <Flame size={18} strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-(--text-primary)">Misi 2 Menit (3 Soal)</h2>
              <p className="text-xs text-(--text-muted) leading-relaxed">
                {queue.entries.length === 0
                  ? 'Semua langkah materi tuntas! Jaga ritme dengan latihan mikro santai.'
                  : 'Lagi padat? Selesaikan 3 soal mikro tanpa timer stres untuk menjaga rantai hari ini.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onStartAtomic}
            className="clay-accent min-h-11 px-4 rounded-2xl text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 shrink-0"
          >
            <Sparkles size={14} strokeWidth={2} />
            <span>Mulai Misi 2 Menit</span>
          </button>
        </section>
      )}

      <section className="flex flex-col gap-3" aria-label="Antrean fokus hari ini">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-(--text-primary)">Antrean Fokus</h2>
          <span className="text-xs text-(--text-muted) tabular-nums">
            {queue.entries.length} kartu aktif
          </span>
        </div>

        {queue.entries.length === 0 ? (
          <div className="clay-card rounded-3xl p-6 text-center space-y-2">
            <p className="text-sm font-bold text-(--text-primary)">Seluruh 43 materi sudah dituntaskan!</p>
            <p className="text-xs text-(--text-muted)">
              Fokus pada review Error Log dan simulasi Try Out rutin sampai hari pelaksanaan UTBK 2027.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {queue.entries.map(({ item, progress, isCarryOver }) => {
              const nextStep = progress.nextSubStep;
              const isChecked = nextStep ? Boolean(state.subStepChecks[nextStep.id]?.checked) : false;
              const subtestLabel = item.subtestCodes.length >= 7 ? 'Semua Subtes' : item.subtestCodes.join(' · ');

              return (
                <article
                  key={item.id}
                  className="clay-card rounded-3xl p-4 flex flex-col gap-3 justify-between"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="clay-inset px-2 py-0.5 rounded-lg text-[10px] font-bold text-(--text-primary)">
                        {TRACK_META[item.track].shortLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#5D6BFF]/12 text-[10px] font-bold text-(--accent-primary)">
                        {subtestLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-(--bg-canvas) text-[10px] font-semibold text-(--text-muted)">
                        {isCarryOver ? `Lanjutan · ${item.weekLabel}` : item.weekLabel}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-bold leading-snug text-(--text-primary) wrap-break-word">
                      {item.displayTitle}
                    </h3>
                    {nextStep && (
                      <button
                        type="button"
                        onClick={() => onToggleSubStep(nextStep.id)}
                        className="reading-surface min-h-11 px-3 py-2.5 rounded-2xl flex items-center gap-2.5 text-left"
                      >
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                            isChecked
                              ? 'bg-(--fb-correct-border) border-(--fb-correct-border) text-white'
                              : 'border-(--text-muted)/40 bg-(--bg-canvas)'
                          }`}
                        >
                          {isChecked && <Check size={14} strokeWidth={2.5} />}
                        </span>
                        <span className="text-xs font-semibold text-(--text-primary) wrap-break-word leading-snug">
                          Langkah berikut: {nextStep.title}
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] font-medium text-(--text-muted) tabular-nums">
                      {progress.checked}/{progress.total} selesai · {item.sourceBadges.join(', ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenItem(item.id)}
                      className="clay-btn min-h-11 px-3.5 rounded-2xl text-xs font-bold text-(--accent-primary) shrink-0"
                    >
                      Detail / Catatan
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

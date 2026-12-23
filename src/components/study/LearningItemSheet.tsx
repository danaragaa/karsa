import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import { TRACK_META, type LearningItem } from '../../data/learning-path-types';
import { resolvePracticePrefill } from '../../utils/learning-item-prefill';
import type { LearningPathState, MasteryStatus } from '../../utils/learning-path-store';
import { BottomSheet } from '../clay/BottomSheet';
import { LearningItemNoteAndLink } from './LearningItemNoteAndLink';

interface LearningItemSheetProps {
  item: LearningItem;
  state: LearningPathState;
  highlightSubStepId?: string | null;
  onToggleSubStep: (subStepId: string) => void;
  onChangeMastery: (itemId: string, status: MasteryStatus) => void;
  onSaveNote: (itemId: string, text: string) => void;
  onSaveLink: (itemId: string, url: string) => { ok: true } | { ok: false; error: string };
  onClose: () => void;
}

const MASTERY_OPTIONS: readonly { value: MasteryStatus; label: string }[] = [
  { value: 'todo', label: 'Belum' },
  { value: 'learning', label: 'Belajar' },
  { value: 'passed', label: 'Lulus' },
];

export function LearningItemSheet({
  item,
  state,
  highlightSubStepId = null,
  onToggleSubStep,
  onChangeMastery,
  onSaveNote,
  onSaveLink,
  onClose,
}: LearningItemSheetProps) {
  const navigate = useNavigate();
  const highlightedStepRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!highlightSubStepId || !highlightedStepRef.current) return;
    const t = window.setTimeout(() => {
      highlightedStepRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 120);
    return () => window.clearTimeout(t);
  }, [highlightSubStepId]);

  const currentMastery = state.masteryMap[item.id]?.status ?? 'todo';
  const practicePrefill = resolvePracticePrefill(item, highlightSubStepId);

  return (
    <BottomSheet
      ariaLabel={item.displayTitle}
      title={item.displayTitle}
      subtitle={`${TRACK_META[item.track].label} · ${item.category} · ${item.weekLabel}`}
      desktopSize="md"
      onClose={onClose}
    >
      {item.hasLegacyLbiNote && (
        <p className="rounded-2xl px-3 py-2 bg-[#5D6BFF]/10 text-[11px] font-medium text-(--text-primary)">
          Subtes <span className="font-bold">LIP</span> (Literasi Ilmu Pengetahuan ·{' '}
          <span className="text-(--text-muted)">ex-LBI</span>)
        </p>
      )}

      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-(--text-muted)">
          Sub-Langkah ({item.subSteps.length})
        </h3>
        <div className="flex flex-col gap-2">
          {item.subSteps.map((step) => {
            const checked = Boolean(state.subStepChecks[step.id]?.checked);
            const isHighlighted = highlightSubStepId === step.id;
            return (
              <button
                key={step.id}
                ref={isHighlighted ? highlightedStepRef : undefined}
                type="button"
                onClick={() => onToggleSubStep(step.id)}
                className={`reading-surface min-h-11 px-3.5 py-2.5 rounded-2xl flex items-start gap-3 text-left ${
                  isHighlighted ? 'ring-2 ring-(--accent-primary) bg-(--accent-primary)/8' : ''
                }`}
              >
                <span
                  className={`w-6 h-6 mt-0.5 rounded-lg flex items-center justify-center shrink-0 border ${
                    checked
                      ? 'bg-(--fb-correct-border) border-(--fb-correct-border) text-white'
                      : 'border-(--text-muted)/40 bg-(--bg-canvas)'
                  }`}
                >
                  {checked && <Check size={14} strokeWidth={2.5} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-semibold leading-snug wrap-break-word ${
                      checked ? 'line-through text-(--text-muted)' : 'text-(--text-primary)'
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-[11px] text-(--text-muted) mt-0.5">
                    {step.sourceBadge} ·{' '}
                    {step.subtestCodes.length >= 7 ? 'Semua Subtes' : step.subtestCodes.join('/')}
                    {step.hasLegacyLbiNote ? ' (ex-LBI)' : ''}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-(--text-muted)">
          Status Penguasaan
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {MASTERY_OPTIONS.map((opt) => {
            const active = currentMastery === opt.value;
            const style = !active
              ? 'clay-btn text-(--text-primary)'
              : opt.value === 'passed'
                ? 'bg-(--fb-correct-bg) border border-(--fb-correct-border) text-(--fb-correct-text)'
                : opt.value === 'learning'
                  ? 'bg-(--fb-doubt-bg) border border-(--fb-doubt-border) text-(--fb-doubt-text)'
                  : 'clay-option-selected text-(--text-primary)';
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeMastery(item.id, opt.value)}
                className={`min-h-11 rounded-2xl text-xs font-bold ${style}`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      <LearningItemNoteAndLink
        itemId={item.id}
        initialNote={state.feynmanNotes[item.id]?.text ?? ''}
        initialLink={state.customLinks[item.id]?.url ?? ''}
        onSaveNote={onSaveNote}
        onSaveLink={onSaveLink}
      />

      <button
        type="button"
        onClick={() => {
          onClose();
          navigate(
            `/generate?subtest=${encodeURIComponent(practicePrefill.subtest)}&focus=${encodeURIComponent(practicePrefill.focus)}`,
          );
        }}
        className="clay-accent min-h-11 px-4 rounded-2xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 w-full"
      >
        <Sparkles size={15} strokeWidth={2} />
        <span>Buat Soal Topik Ini</span>
      </button>
    </BottomSheet>
  );
}

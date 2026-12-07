import { CalendarClock, CheckCircle2, RotateCcw } from 'lucide-react';
import type { ErrorBankItem, MistakeReason, QuizSessionRecord } from '../../types/snbt';
import {
  formatNextReviewLabel,
  getNormalizedSrsState,
  MAX_SRS_STAGE,
} from '../../utils/srs-scheduler';
import { MistakeReasonPills } from './MistakeReasonPills';

interface ResultErrorFeedbackProps {
  mode: QuizSessionRecord['mode'];
  isCorrect: boolean;
  wasAnswered: boolean;
  item: ErrorBankItem;
  onReasonChange: (next: MistakeReason | undefined) => void;
}

export function ResultErrorFeedback({
  mode,
  isCorrect,
  wasAnswered,
  item,
  onReasonChange,
}: ResultErrorFeedbackProps) {
  const srs = getNormalizedSrsState(item);
  const reviewLabel = formatNextReviewLabel(item);
  const showSrsBanner = mode === 'error_bank' && wasAnswered;
  const showReasonPicker = !isCorrect || !srs.mastered;

  if (!showSrsBanner && !showReasonPicker) return null;

  return (
    <div className="reading-surface p-3.5 flex flex-col gap-2.5">
      {showSrsBanner && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-semibold flex items-center justify-between gap-2 ${
            srs.mastered
              ? 'clay-feedback-correct'
              : isCorrect
                ? 'clay-option-selected text-[#1D2042]'
                : 'clay-feedback-doubt'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 min-w-0">
            {srs.mastered ? (
              <CheckCircle2 size={14} strokeWidth={2} className="shrink-0" />
            ) : isCorrect ? (
              <CalendarClock size={14} strokeWidth={2} className="text-[#5D6BFF] shrink-0" />
            ) : (
              <RotateCcw size={14} strokeWidth={2} className="shrink-0" />
            )}
            <span className="truncate">
              {srs.mastered
                ? 'Tuntas dikuasai!'
                : isCorrect
                  ? `Naik ke Tahap ${srs.srsStage}/${MAX_SRS_STAGE}`
                  : `Reset ke Tahap 0 (${srs.lapses}× meleset)`}
            </span>
          </span>
          <span className="shrink-0 tabular-nums opacity-90">
            {srs.mastered ? 'Tuntas' : `Ulang: ${reviewLabel}`}
          </span>
        </div>
      )}

      {showReasonPicker && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold text-[#7B84A6]">
            Diagnosa penyebab salah (1 ketuk)
          </span>
          <MistakeReasonPills value={item.mistakeReason} onChange={onReasonChange} />
        </div>
      )}
    </div>
  );
}

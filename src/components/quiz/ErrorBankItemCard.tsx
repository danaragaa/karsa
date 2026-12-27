import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Flame, Pencil, Sparkles } from 'lucide-react';
import type {
  ErrorBankItem,
  MistakeReason,
  Passage,
  Question,
  SubtestCode,
} from '../../types/snbt';
import {
  AI_SCRATCHPAD_WARNING_TEXT,
  detectAiScratchpadWarning,
} from '../../utils/explanation-warning';
import {
  formatNextReviewLabel,
  getNormalizedSrsState,
  isItemDue,
  isLeechItem,
} from '../../utils/srs-scheduler';
import { MistakeReasonPills } from '../error-bank/MistakeReasonPills';
import { ErrorNoteEditor } from '../error-bank/ErrorNoteEditor';
import { getErrorNote } from '../../utils/error-notes-storage';
import { MathText } from '../math/MathText';
import { PassageViewer } from './PassageViewer';
import { ReexplainBox } from './ReexplainBox';

interface ErrorBankItemCardProps {
  item: ErrorBankItem;
  question: Question;
  passage: Passage | null;
  onReasonChange: (questionId: string, next: MistakeReason | undefined) => void;
  onGenerateFresh: (subtest: SubtestCode, topic?: string) => void;
  onEditQuestion?: () => void;
}

function toInlinePreview(prompt: string): string {
  return prompt
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, math: string) => `$${math.trim()}$`)
    .replace(/\s*\n+\s*/g, ' ')
    .trim();
}

function formatKeyBadge(question: Question): string {
  if (question.type === 'single_choice') {
    const opt = question.options.find((o) => o.key === question.correctKey);
    return opt ? `Kunci: ${opt.key}` : `Kunci: ${question.correctKey}`;
  }
  if (question.type === 'short_answer') {
    return `Kunci: ${question.acceptedAnswers[0] ?? '-'}`;
  }
  return `Tabel ${question.rows.length} pernyataan`;
}

export function ErrorBankItemCard({
  item,
  question,
  passage,
  onReasonChange,
  onGenerateFresh,
  onEditQuestion,
}: ErrorBankItemCardProps) {
  const [open, setOpen] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const hasSavedNote = Boolean(getErrorNote(item.questionId));
  const srs = getNormalizedSrsState(item);
  const due = isItemDue(item);
  const leech = !srs.mastered && isLeechItem(item);
  const reviewLabel = formatNextReviewLabel(item);
  const showFreshCta = !srs.mastered && (leech || item.mistakeReason === 'konsep');

  const scheduleTone = srs.mastered
    ? 'clay-feedback-correct rounded-xl'
    : due
      ? 'clay-feedback-doubt rounded-xl'
      : 'clay-inset text-[#7B84A6]';

  return (
    <article className="reading-surface p-4 flex flex-col gap-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span className="clay-inset px-2 py-0.5 text-xs font-semibold text-[#1D2042] shrink-0">
            {item.subtest}
          </span>
          <span className={`px-2 py-0.5 text-[11px] font-semibold shrink-0 ${scheduleTone}`}>
            {reviewLabel}
          </span>
          {leech && (
            <span className="clay-feedback-wrong px-2 py-0.5 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 shrink-0">
              <Flame size={11} strokeWidth={2.2} />
              Sering Salah
            </span>
          )}
        </div>
        <span className="clay-inset px-2 py-0.5 rounded-xl text-[11px] font-semibold text-[#7B84A6] tabular-nums shrink-0">
          {item.wrongCount}×
        </span>
      </div>

      {question.topic && (
        <p className="text-[11px] font-medium text-[#7B84A6] truncate">{question.topic}</p>
      )}

      {!open ? (
        <div className="line-clamp-2 overflow-hidden">
          <MathText
            text={toInlinePreview(question.prompt)}
            inline
            className="text-sm leading-relaxed text-[#1D2042]"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3 pt-1">
          {passage && (
            <PassageViewer passage={passage} defaultExpanded={false} />
          )}
          <MathText text={question.prompt} className="text-[#1D2042]" />
          {attempted || hasSavedNote ? (
            <>
              <div className="clay-feedback-correct rounded-xl px-3 py-2 text-xs font-semibold">
                {formatKeyBadge(question)}
              </div>
              <div className="border-t border-[#7B84A6]/20 pt-3 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#5D6BFF]">
                    Pembahasan
                  </h3>
                  {onEditQuestion && (
                    <button
                      type="button"
                      onClick={onEditQuestion}
                      className="clay-btn min-h-11 px-3 rounded-xl text-xs font-bold text-(--accent-primary) inline-flex items-center gap-1.5 shrink-0"
                    >
                      <Pencil size={13} strokeWidth={2.2} />
                      <span>Edit</span>
                    </button>
                  )}
                </div>
                {detectAiScratchpadWarning(question.explanation) && (
                  <div className="rounded-2xl border border-(--fb-doubt-border) bg-(--fb-doubt-bg) text-(--fb-doubt-text) px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium leading-relaxed inline-flex items-start gap-2 min-w-0 flex-1 wrap-break-word">
                      <AlertTriangle size={14} strokeWidth={2.2} className="shrink-0 mt-0.5" />
                      <span>{AI_SCRATCHPAD_WARNING_TEXT}</span>
                    </p>
                    {onEditQuestion && (
                      <button
                        type="button"
                        onClick={onEditQuestion}
                        className="clay-btn min-h-11 px-3 rounded-xl text-xs font-bold text-(--text-primary) shrink-0"
                      >
                        Edit Soal
                      </button>
                    )}
                  </div>
                )}
                <MathText text={question.explanation} spaced className="text-[#1D2042]" />
              </div>
              <ReexplainBox
                key={question.id}
                question={question}
                passage={passage}
                userAnswer={null}
              />
              <ErrorNoteEditor questionId={item.questionId} />
            </>
          ) : (
            <button
              type="button"
              onClick={() => setAttempted(true)}
              className="clay-btn min-h-11 w-full rounded-2xl px-3 text-sm font-semibold text-(--text-primary)"
            >
              Saya sudah mencoba menjawab
            </button>
          )}
        </div>
      )}

      <MistakeReasonPills
        value={item.mistakeReason}
        onChange={(next) => onReasonChange(item.questionId, next)}
      />

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="clay-pill px-3 py-1.5 text-xs font-semibold text-[#5D6BFF] inline-flex items-center gap-1"
        >
          {open ? 'Tutup Pembahasan' : 'Lihat Pembahasan'}
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>

        {showFreshCta && (
          <button
            type="button"
            onClick={() => onGenerateFresh(item.subtest, question.topic)}
            className="clay-pill px-3 py-1.5 text-xs font-semibold text-[#1D2042] inline-flex items-center gap-1.5 shrink-0"
          >
            <Sparkles size={13} strokeWidth={2} className="text-[#5D6BFF]" />
            Buat Soal Baru
          </button>
        )}
      </div>
    </article>
  );
}

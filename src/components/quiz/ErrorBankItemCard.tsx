import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ErrorBankItem, Passage, Question } from '../../types/snbt';
import { MathText } from '../math/MathText';
import { PassageViewer } from './PassageViewer';
import { ReexplainBox } from './ReexplainBox';

interface ErrorBankItemCardProps {
  item: ErrorBankItem;
  question: Question;
  passage: Passage | null;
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
}: ErrorBankItemCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <article className="reading-surface p-4 flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="clay-inset px-2 py-1 text-xs font-semibold text-[#1D2042] shrink-0">
            {item.subtest}
          </span>
          {question.topic && (
            <span className="text-xs font-medium text-[#7B84A6] truncate">
              {question.topic}
            </span>
          )}
        </div>
        <span className="clay-inset px-2 py-1 rounded-xl text-[11px] font-semibold text-[#7B84A6] tabular-nums shrink-0">
          {item.wrongCount}× salah/lambat
        </span>
      </div>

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
          <div className="clay-feedback-correct rounded-xl px-3 py-2 text-xs font-semibold">
            {formatKeyBadge(question)}
          </div>
          <div className="border-t border-[#7B84A6]/20 pt-3 flex flex-col gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#5D6BFF]">
              Pembahasan
            </h3>
            <MathText text={question.explanation} spaced className="text-[#1D2042]" />
          </div>
          <ReexplainBox
            key={question.id}
            question={question}
            passage={passage}
            userAnswer={null}
          />
        </div>
      )}

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="clay-pill self-start px-3 py-1.5 text-xs font-semibold text-[#5D6BFF] inline-flex items-center gap-1"
      >
        {open ? 'Tutup Pembahasan' : 'Lihat Pembahasan'}
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
    </article>
  );
}

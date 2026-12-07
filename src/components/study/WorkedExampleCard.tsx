import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';
import type { WorkedExample } from '../../types/study';
import { MathText } from '../math/MathText';

interface WorkedExampleCardProps {
  example: WorkedExample;
}

export function WorkedExampleCard({ example }: WorkedExampleCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <section
      className="reading-surface p-4 flex flex-col gap-3"
      aria-label="Contoh soal dan pembahasan"
    >
      <h3 className="text-xs font-semibold uppercase tracking-wide text-[#5D6BFF] flex items-center gap-1.5">
        <Lightbulb size={14} strokeWidth={2} />
        Contoh Soal UTBK
      </h3>

      <MathText text={example.prompt} className="allow-select text-[#1D2042]" />

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="clay-btn w-full py-2.5 px-3.5 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-1.5"
      >
        {open ? 'Sembunyikan Pembahasan' : 'Lihat Pembahasan Contoh'}
        {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>

      {open && (
        <div className="allow-select flex flex-col gap-3 pt-1 border-t border-[#7B84A6]/20">
          <ol className="flex flex-col gap-2.5">
            {example.steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-[#1D2042]">
                <span className="clay-inset w-6 h-6 rounded-lg text-[11px] font-bold text-[#5D6BFF] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <MathText text={step} />
                </div>
              </li>
            ))}
          </ol>

          <div className="clay-feedback-correct rounded-xl p-3 flex items-start gap-2">
            <CheckCircle2 size={16} strokeWidth={2} className="shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wide mb-0.5">
                Jawaban Akhir
              </p>
              <MathText text={example.answer} />
            </div>
          </div>

          {example.trapNote && (
            <div className="clay-feedback-doubt rounded-xl p-3 flex items-start gap-2">
              <AlertTriangle size={15} strokeWidth={2} className="shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wide mb-0.5">
                  Catatan Jebakan
                </p>
                <MathText text={example.trapNote} />
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

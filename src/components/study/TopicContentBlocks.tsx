import { AlertTriangle, BookOpen } from 'lucide-react';
import type { SyllabusTopic } from '../../types/study';
import { MathText } from '../math/MathText';

interface TopicContentBlocksProps {
  topic: SyllabusTopic;
}

export function TopicContentBlocks({ topic }: TopicContentBlocksProps) {
  return (
    <>
      <section
        className="reading-surface allow-select p-4 flex flex-col gap-2"
        aria-label="Ringkasan konsep"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[#5D6BFF] flex items-center gap-1.5">
          <BookOpen size={14} strokeWidth={2} />
          Konsep Inti
        </h3>
        <MathText text={topic.summary} className="text-[#1D2042]" />
      </section>

      <section
        className="reading-surface allow-select p-4 flex flex-col gap-2.5"
        aria-label="Rumus dan pola kunci"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[#1D2042]">
          Rumus & Pola Kunci
        </h3>
        <ul className="flex flex-col gap-2.5">
          {topic.keyFormulas.map((formula, idx) => (
            <li
              key={idx}
              className="border-l-2 border-[#5D6BFF]/40 pl-3 text-[#1D2042]"
            >
              <MathText text={formula} />
            </li>
          ))}
        </ul>
      </section>

      <section
        className="clay-feedback-doubt allow-select rounded-2xl p-4 flex flex-col gap-2"
        aria-label="Jebakan umum UTBK"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wide flex items-center gap-1.5">
          <AlertTriangle size={14} strokeWidth={2} />
          Jebakan Umum UTBK
        </h3>
        <ul className="list-disc pl-4 flex flex-col gap-2">
          {topic.commonTraps.map((trap, idx) => (
            <li key={idx}>
              <MathText text={trap} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import type { Passage } from '../../types/snbt';
import { MathText } from '../math/MathText';

interface PassageViewerProps {
  passage: Passage;
}

export function PassageViewer({ passage }: PassageViewerProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <section className="reading-surface p-4" aria-label="Teks bacaan">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full flex items-center justify-between gap-2 text-left"
      >
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#5D6BFF]">
          <BookOpen size={16} strokeWidth={1.75} />
          Teks Bacaan
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#7B84A6]">
          {expanded ? 'Sembunyikan' : 'Tampilkan'}
          {expanded ? (
            <ChevronUp size={16} strokeWidth={1.75} />
          ) : (
            <ChevronDown size={16} strokeWidth={1.75} />
          )}
        </span>
      </button>

      {expanded && (
        <div className="mt-3">
          {passage.title && (
            <h2 className="mb-2.5 text-[16px] font-semibold leading-snug text-[#1D2042]">
              {passage.title}
            </h2>
          )}
          <MathText text={passage.content} className="text-[#1D2042]" />
          {passage.source && (
            <p className="mt-3 text-xs text-[#7B84A6]">
              Sumber: {passage.source}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

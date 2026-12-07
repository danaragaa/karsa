import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Pin } from 'lucide-react';
import type { Passage } from '../../types/snbt';
import { MathText } from '../math/MathText';

interface PassageViewerProps {
  passage: Passage;
  defaultExpanded?: boolean;
  isPinned?: boolean;
  onTogglePin?: () => void;
}

export function PassageViewer({
  passage,
  defaultExpanded = true,
  isPinned = false,
  onTogglePin,
}: PassageViewerProps) {
  const [expanded, setExpanded] = useState(isPinned ? true : defaultExpanded);
  const showBody = isPinned || expanded;

  const handleToggleExpand = () => {
    if (isPinned && onTogglePin) {
      onTogglePin();
      setExpanded(false);
      return;
    }
    setExpanded((prev) => !prev);
  };

  const handleTogglePin = () => {
    if (!onTogglePin) return;
    if (!isPinned) setExpanded(true);
    onTogglePin();
  };

  return (
    <section
      className={`reading-surface p-4 ${
        isPinned
          ? 'sticky top-[max(0.5rem,env(safe-area-inset-top))] z-20 passage-pinned'
          : ''
      }`}
      aria-label="Teks bacaan"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleToggleExpand}
          aria-expanded={showBody}
          className="flex items-center gap-2 text-left min-w-0 flex-1"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5D6BFF] shrink-0">
            <BookOpen size={15} strokeWidth={1.75} />
            Teks Bacaan
          </span>
          <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#7B84A6]">
            {showBody ? 'Tutup' : 'Buka'}
            {showBody ? (
              <ChevronUp size={15} strokeWidth={1.75} />
            ) : (
              <ChevronDown size={15} strokeWidth={1.75} />
            )}
          </span>
        </button>

        {onTogglePin && (
          <button
            type="button"
            onClick={handleTogglePin}
            aria-pressed={isPinned}
            aria-label={isPinned ? 'Buka kunci bacaan' : 'Kunci bacaan di atas layar'}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 ${
              isPinned ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
            }`}
          >
            <Pin size={12} strokeWidth={2} />
            {isPinned ? 'Buka Kunci' : 'Kunci Bacaan'}
          </button>
        )}
      </div>

      {showBody && (
        <div
          className={`allow-select mt-3 ${
            isPinned ? 'max-h-[36dvh] overflow-y-auto pr-1' : ''
          }`}
        >
          {passage.title && (
            <h2 className="mb-2.5 text-base font-semibold leading-snug text-[#1D2042]">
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

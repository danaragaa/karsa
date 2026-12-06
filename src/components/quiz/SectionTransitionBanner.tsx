import { useEffect, useState } from 'react';
import { Play, Timer } from 'lucide-react';
import type { SubtestSection } from '../../types/snbt';
import { formatDuration } from '../../utils/session-stats';

interface SectionTransitionBannerProps {
  section: SubtestSection;
  sectionIndex: number;
  totalSections: number;
  onStartNow: () => void;
}

export function SectionTransitionBanner({
  section,
  sectionIndex,
  totalSections,
  onStartNow,
}: SectionTransitionBannerProps) {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId);
          window.setTimeout(onStartNow, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [onStartNow]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D2042]/55 backdrop-blur-xs flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Transisi blok ujian"
    >
      <div className="clay-card w-full max-w-sm p-6 flex flex-col items-center text-center gap-4">
        <span className="clay-inset px-3 py-1 rounded-full text-xs font-semibold text-[#5D6BFF] tabular-nums">
          Blok {sectionIndex + 1} dari {totalSections}
        </span>

        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#7B84A6]">
            Bersiap ke Subtes Berikutnya
          </p>
          <h2 className="text-lg font-bold text-[#1D2042]">{section.name}</h2>
        </div>

        <div className="clay-inset w-full px-4 py-3 flex items-center justify-center gap-4 text-xs font-semibold text-[#1D2042] tabular-nums">
          <span>{section.questions.length} soal</span>
          <span className="text-[#7B84A6]">·</span>
          <span className="inline-flex items-center gap-1">
            <Timer size={14} className="text-[#5D6BFF]" />
            {formatDuration(section.durationSeconds)}
          </span>
        </div>

        <p className="text-xs text-[#7B84A6] tabular-nums">
          Timer blok baru dimulai dalam{' '}
          <strong className="text-[#1D2042]">{Math.max(1, countdown)}</strong> detik…
        </p>

        <button
          type="button"
          onClick={onStartNow}
          className="clay-accent w-full py-3 px-4 rounded-2xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2"
        >
          <Play size={15} strokeWidth={2.2} />
          Mulai Sekarang
        </button>
      </div>
    </div>
  );
}

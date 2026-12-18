import { ChevronRight, Layers } from 'lucide-react';

interface TryoutPromoBannerProps {
  onOpen: () => void;
}

export function TryoutPromoBanner({ onOpen }: TryoutPromoBannerProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="col-span-2 clay-card px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-transform active:scale-98"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="clay-inset w-10 h-10 rounded-xl flex items-center justify-center text-[#5D6BFF] shrink-0">
          <Layers size={18} strokeWidth={1.85} />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#1D2042] truncate">
            Susun Try Out
          </h2>
          <p className="text-xs text-[#7B84A6] truncate">
            Gabungkan soal tersimpan &amp; AI (160 soal · 195 mnt, atau parsial)
          </p>
        </div>
      </div>
      <ChevronRight size={18} className="text-[#7B84A6] shrink-0" />
    </button>
  );
}

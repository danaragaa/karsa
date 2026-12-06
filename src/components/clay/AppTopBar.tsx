import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface AppTopBarProps {
  title: string;
  subtitle?: string;
  backLabel?: string;
  trailing?: ReactNode;
  onBack: () => void;
}

export function AppTopBar({
  title,
  subtitle,
  backLabel = 'Kembali ke Beranda',
  trailing,
  onBack,
}: AppTopBarProps) {
  return (
    <header className="flex items-center justify-between gap-3 py-0.5">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onBack}
          aria-label={backLabel}
          className="clay-btn w-11 h-11 rounded-full flex items-center justify-center text-[#1D2042] shrink-0"
        >
          <ArrowLeft size={19} strokeWidth={2} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="font-brand text-lg font-bold leading-tight text-[#1D2042] truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-[#7B84A6] truncate mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </header>
  );
}

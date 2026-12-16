import type { FocusEvent, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useHardwareBackHandler } from '../../hooks/useAndroidBridge';

interface BottomSheetProps {
  ariaLabel: string;
  title?: string;
  subtitle?: string;
  leading?: ReactNode;
  closeDisabled?: boolean;
  desktopSize?: 'sm' | 'md' | 'lg';
  onClose: () => void;
  children: ReactNode;
}

const DESKTOP_SIZE_CLASS: Record<NonNullable<BottomSheetProps['desktopSize']>, string> = {
  sm: 'lg:max-w-md',
  md: 'lg:max-w-xl',
  lg: 'lg:max-w-2xl',
};

export function BottomSheet({
  ariaLabel,
  title,
  subtitle,
  leading,
  closeDisabled = false,
  desktopSize = 'md',
  onClose,
  children,
}: BottomSheetProps) {
  useHardwareBackHandler(!closeDisabled, onClose);
  if (typeof document === 'undefined') return null;

  const handleFocusCapture = (event: FocusEvent<HTMLDivElement>) => {
    const target = event.target;
    if (
      (target instanceof HTMLInputElement && target.type !== 'file') ||
      target instanceof HTMLTextAreaElement
    ) {
      window.setTimeout(() => {
        target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, 140);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onClick={() => {
        if (!closeDisabled) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/50 karsa-scrim flex items-end justify-center lg:items-center lg:justify-center lg:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`sheet-surface karsa-sheet w-full max-w-md rounded-t-[28px] max-h-[90dvh] flex flex-col lg:rounded-3xl lg:max-h-[85vh] ${DESKTOP_SIZE_CLASS[desktopSize]}`}
      >
        <div
          aria-hidden="true"
          className="w-9 h-1 rounded-full bg-[#7B84A6]/35 mx-auto mt-3 mb-1 shrink-0 lg:hidden"
        />

        {title && (
          <header className="px-5 pt-2 pb-2.5 flex items-start justify-between gap-3 shrink-0">
            <div className="flex items-start gap-2.5 min-w-0">
              {leading}
              <div className="min-w-0">
                <h2 className="wrap-break-word text-base font-semibold text-[#1D2042] leading-snug">
                  {title}
                </h2>
                {subtitle && (
                  <p className="wrap-break-word text-xs text-[#7B84A6] mt-0.5 leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              disabled={closeDisabled}
              onClick={onClose}
              aria-label={`Tutup ${ariaLabel}`}
              className="clay-btn min-h-11 min-w-11 rounded-full flex items-center justify-center text-[#1D2042] shrink-0 disabled:opacity-40"
            >
              <X size={17} strokeWidth={2} />
            </button>
          </header>
        )}

        <div
          onFocusCapture={handleFocusCapture}
          className="px-5 pt-1.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:pb-6 overflow-y-auto flex flex-col gap-4"
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

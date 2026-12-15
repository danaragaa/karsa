import { createPortal } from 'react-dom';

interface SnackbarProps {
  message: string | null;
  hasBottomNav?: boolean;
}

export function Snackbar({ message, hasBottomNav = false }: SnackbarProps) {
  if (!message || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-x-0 z-50 pointer-events-none flex justify-center px-4 ${
        hasBottomNav
          ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-5'
          : 'bottom-[max(1.25rem,env(safe-area-inset-bottom))]'
      }`}
    >
      <div className="karsa-snackbar pointer-events-auto max-w-md w-full rounded-2xl bg-[#1E293B] text-[#F8FAFF] border border-white/10 px-4 py-3 text-xs font-medium leading-relaxed shadow-lg">
        {message}
      </div>
    </div>,
    document.body,
  );
}

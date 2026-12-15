interface KarsaBrandMarkProps {
  variant?: 'hero' | 'sidebar';
}

export function KarsaBrandMark({ variant = 'hero' }: KarsaBrandMarkProps) {
  const isSidebar = variant === 'sidebar';

  return (
    <div className="flex items-center gap-3 min-w-0">
      <span
        aria-hidden="true"
        className={
          isSidebar
            ? 'clay-accent w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0'
            : 'w-10 h-10 rounded-[14px] bg-white/15 border border-white/25 flex items-center justify-center shrink-0'
        }
      >
        <svg viewBox="0 0 32 32" className="w-6 h-6 text-white" fill="none">
          <path
            d="M8.5 7.5V24.5M8.5 17L19.5 9M13.6 13.3L21 24.5"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25 3.4C25.25 5 25.85 5.6 27.45 5.85C25.85 6.1 25.25 6.7 25 8.3C24.75 6.7 24.15 6.1 22.55 5.85C24.15 5.6 24.75 5 25 3.4Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <div className="min-w-0">
        {isSidebar ? (
          <p className="font-brand text-[21px] font-bold leading-none text-[#1D2042] truncate">
            Karsa
          </p>
        ) : (
          <h1 className="font-brand text-[23px] font-bold leading-none text-white truncate">
            Karsa
          </h1>
        )}
        <p
          className={`text-[10px] font-semibold uppercase tracking-[0.14em] leading-none mt-1 truncate ${
            isSidebar ? 'text-(--text-muted)' : 'text-white/75'
          }`}
        >
          SNBT OFFLINE DRILL
        </p>
      </div>
    </div>
  );
}

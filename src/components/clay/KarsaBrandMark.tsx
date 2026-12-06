export function KarsaBrandMark() {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <span
        aria-hidden="true"
        className="clay-btn-hero w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
      >
        <svg viewBox="0 0 64 64" className="w-6 h-6" fill="none">
          <rect x="17" y="15" width="8" height="34" rx="4" fill="#F8FAFF" />
          <path
            d="M45 19L30 32L45 45"
            stroke="#F8FAFF"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <div className="min-w-0">
        <h1 className="font-brand text-[21px] font-bold leading-none text-white truncate">
          Karsa
        </h1>
        <p className="text-[11px] font-medium text-white/80 leading-tight mt-0.5 truncate">
          SNBT Offline Drill
        </p>
      </div>
    </div>
  );
}

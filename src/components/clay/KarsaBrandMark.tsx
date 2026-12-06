export function KarsaBrandMark() {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <svg
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="w-7 h-7 shrink-0 text-white"
        fill="none"
      >
        <path
          d="M5 4H10.5V14.7L21.2 4H27.4L16.2 15.2L27.8 28H21.4L13.1 18.3L10.5 20.9V28H5V4Z"
          fill="currentColor"
        />
      </svg>
      <div className="min-w-0">
        <h1 className="font-brand text-[22px] font-bold leading-none text-white truncate">
          Karsa
        </h1>
        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/75 leading-tight mt-1 truncate">
          SNBT OFFLINE DRILL
        </p>
      </div>
    </div>
  );
}

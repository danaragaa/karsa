import type { ErrorBankItem, MistakeReason } from '../../types/snbt';
import { MISTAKE_REASON_LIST, MISTAKE_REASON_META } from './mistake-reasons';

interface MistakeStatsCardProps {
  items: readonly ErrorBankItem[];
}

export function MistakeStatsCard({ items }: MistakeStatsCardProps) {
  if (items.length === 0) return null;

  const counts: Record<MistakeReason, number> = {
    konsep: 0,
    teliti: 0,
    waktu: 0,
    jebakan: 0,
  };
  let taggedTotal = 0;

  for (const item of items) {
    if (item.mistakeReason && item.mistakeReason in counts) {
      counts[item.mistakeReason] += 1;
      taggedTotal += 1;
    }
  }

  let topReason: MistakeReason | null = null;
  let topCount = 0;
  for (const meta of MISTAKE_REASON_LIST) {
    if (counts[meta.id] > topCount) {
      topCount = counts[meta.id];
      topReason = meta.id;
    }
  }

  const topMeta = topReason ? MISTAKE_REASON_META[topReason] : null;
  const topPct =
    taggedTotal > 0 && topCount > 0 ? Math.round((topCount / taggedTotal) * 100) : 0;

  return (
    <section
      className="clay-card p-4 flex flex-col gap-3"
      aria-label="Penyebab sering salah"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#1D2042]">Penyebab Sering Salah</h2>
        <span className="text-[11px] font-medium text-[#7B84A6] tabular-nums">
          {taggedTotal}/{items.length} ditandai
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {MISTAKE_REASON_LIST.map(({ id, label, icon: Icon }) => {
          const count = counts[id];
          const pct = taggedTotal > 0 ? Math.round((count / taggedTotal) * 100) : 0;
          const isTop = topReason === id && count > 0;
          return (
            <div
              key={id}
              className={`rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2 ${
                isTop ? 'clay-option-selected' : 'clay-inset'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Icon
                  size={14}
                  strokeWidth={2}
                  className={isTop ? 'text-[#5D6BFF] shrink-0' : 'text-[#7B84A6] shrink-0'}
                />
                <span className="text-xs font-medium text-[#1D2042] truncate">{label}</span>
              </div>
              <span className="text-xs font-bold text-[#1D2042] tabular-nums shrink-0">
                {count}
                {taggedTotal > 0 && (
                  <span className="font-normal text-[10px] text-[#7B84A6]"> ({pct}%)</span>
                )}
              </span>
            </div>
          );
        })}
      </div>

      <p className="text-xs leading-relaxed text-[#7B84A6]">
        {topMeta ? (
          <>
            Paling sering karena <strong className="text-[#1D2042]">{topMeta.label}</strong> ({topPct}%):{' '}
            {topMeta.tip}
          </>
        ) : (
          'Pilih alasan salah di tiap kartu soal bawah supaya kelihatan kebiasaan yang paling perlu dibenahi.'
        )}
      </p>
    </section>
  );
}

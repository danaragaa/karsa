import { Archive, Search, Sparkles, X } from 'lucide-react';
import {
  PACKAGE_SUBTEST_FILTERS,
  type PackageListFilter,
  type PackageStatus,
  type PackageSubtestFilter,
  type PackageTab,
} from '../../utils/package-organizer';

interface PackageOrganizerBarProps {
  filter: PackageListFilter;
  latihanCount: number;
  tryoutCount: number;
  archivedCount: number;
  completedCount: number;
  onChange: (patch: Partial<PackageListFilter>) => void;
  onArchiveCompleted: () => void;
}

const STATUS_FILTERS: { id: PackageStatus; label: string }[] = [
  { id: 'active', label: 'Aktif' },
  { id: 'uncompleted', label: 'Belum Selesai' },
  { id: 'completed', label: 'Selesai' },
  { id: 'archived', label: 'Arsip' },
];

function FilterButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`clay-pill min-h-11 min-w-11 px-3 text-xs font-semibold whitespace-nowrap ${
        active ? 'clay-pill-accent text-white' : 'text-(--text-primary)'
      }`}
    >
      {label}
    </button>
  );
}

export function PackageOrganizerBar({
  filter,
  latihanCount,
  tryoutCount,
  archivedCount,
  completedCount,
  onChange,
  onArchiveCompleted,
}: PackageOrganizerBarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Jenis paket">
        {([
          ['latihan', 'Latihan', latihanCount],
          ['tryout', 'Try Out', tryoutCount],
        ] as [PackageTab, string, number][]).map(([tab, label, count]) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={filter.tab === tab}
            onClick={() => onChange({ tab, subtest: 'ALL' })}
            className={`min-h-11 min-w-11 rounded-2xl px-3 text-sm font-semibold flex items-center justify-center gap-2 ${
              filter.tab === tab ? 'clay-pill-accent text-white' : 'clay-btn text-(--text-primary)'
            }`}
          >
            <span>{label}</span>
            <span className="tabular-nums opacity-80">{count}</span>
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <label className="reading-surface min-w-0 flex flex-1 items-center gap-2 rounded-2xl px-3">
          <Search size={16} className="shrink-0 text-(--text-muted)" aria-hidden="true" />
          <input
            type="search"
            value={filter.query}
            onChange={(event) => onChange({ query: event.target.value })}
            placeholder="Cari judul atau topik..."
            aria-label="Cari judul atau topik"
            className="min-h-11 min-w-0 w-full bg-transparent text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none"
          />
          {filter.query && (
            <button
              type="button"
              onClick={() => onChange({ query: '' })}
              aria-label="Hapus pencarian"
              className="clay-pill min-h-11 min-w-11 shrink-0 flex items-center justify-center text-(--text-muted)"
            >
              <X size={16} />
            </button>
          )}
        </label>
        {completedCount > 0 && (
          <button
            type="button"
            onClick={onArchiveCompleted}
            className="clay-btn min-h-11 min-w-11 px-2.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-(--text-primary)"
          >
            <Sparkles size={15} className="shrink-0 text-(--accent-primary)" />
            <span className="max-w-20 text-left leading-tight">Rapikan Selesai</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Filter status">
        {STATUS_FILTERS.map(({ id, label }) => (
          <FilterButton
            key={id}
            active={filter.status === id}
            label={id === 'archived' ? `${label} (${archivedCount})` : label}
            onClick={() => onChange({ status: id })}
          />
        ))}
      </div>

      {filter.tab === 'latihan' && (
        <div className="flex flex-wrap gap-2" aria-label="Filter subtes">
          {PACKAGE_SUBTEST_FILTERS.map((subtest: PackageSubtestFilter) => (
            <FilterButton
              key={subtest}
              active={filter.subtest === subtest}
              label={subtest === 'ALL' ? 'Semua' : subtest}
              onClick={() => onChange({ subtest })}
            />
          ))}
        </div>
      )}
      <p className="flex items-center gap-1 text-[11px] leading-snug text-(--text-muted)">
        <Archive size={13} aria-hidden="true" /> Arsip hanya menyembunyikan paket; riwayat dan Ulasan SRS tetap aman.
      </p>
    </div>
  );
}

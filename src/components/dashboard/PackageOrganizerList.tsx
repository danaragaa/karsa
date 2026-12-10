import type { QuestionPackage } from '../../types/snbt';
import type { PackageListFilter, PackageTimeGroup } from '../../utils/package-organizer';
import { PackageOrganizerCard } from './PackageOrganizerCard';

interface PackageOrganizerListProps {
  groups: PackageTimeGroup[];
  filter: PackageListFilter;
  visibleCount: number;
  hasAnyInTab: boolean;
  archivedIds: Set<string>;
  completedIds: Set<string>;
  activePackageId: string | null;
  onSelect: (pkg: QuestionPackage) => void;
  onToggleArchive: (pkg: QuestionPackage) => void;
  onLoadMore: () => void;
}

export function PackageOrganizerList({
  groups,
  filter,
  visibleCount,
  hasAnyInTab,
  archivedIds,
  completedIds,
  activePackageId,
  onSelect,
  onToggleArchive,
  onLoadMore,
}: PackageOrganizerListProps) {
  const total = groups.reduce((sum, group) => sum + group.packages.length, 0);
  const visibleGroups: PackageTimeGroup[] = [];
  let remaining = visibleCount;
  groups.forEach((group) => {
    const shown = group.packages.slice(0, remaining);
    remaining -= shown.length;
    if (shown.length) visibleGroups.push({ ...group, packages: shown });
  });

  if (!total) {
    const message = filter.status === 'archived'
      ? 'Arsip masih kosong. Paket yang diarsip bisa dipulihkan kapan saja.'
      : filter.tab === 'tryout' && !hasAnyInTab
        ? 'Belum ada paket Try Out. Kamu bisa membuatnya dari menu Buat Try Out.'
        : 'Tidak ada paket yang cocok. Coba ubah filter atau kata kunci.';
    return <p className="reading-surface rounded-3xl p-4 text-center text-sm leading-relaxed text-(--text-muted)">{message}</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {visibleGroups.map((group) => (
        <section key={group.label} aria-label={group.label} className="flex flex-col gap-2">
          <h3 className="px-1 text-xs font-semibold text-(--text-muted)">{group.label}</h3>
          {group.packages.map((pkg) => (
            <PackageOrganizerCard
              key={pkg.id}
              pkg={pkg}
              active={pkg.id === activePackageId}
              archived={archivedIds.has(pkg.id)}
              completed={completedIds.has(pkg.id)}
              onSelect={() => onSelect(pkg)}
              onToggleArchive={() => onToggleArchive(pkg)}
            />
          ))}
        </section>
      ))}
      {total > visibleCount && (
        <button
          type="button"
          onClick={onLoadMore}
          className="clay-btn min-h-11 w-full rounded-2xl px-4 text-sm font-semibold text-(--text-primary)"
        >
          Muat 10 Paket Lagi (sisa {total - visibleCount})
        </button>
      )}
    </div>
  );
}

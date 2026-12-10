import { useEffect, useMemo, useState } from 'react';
import type { QuestionPackage, QuizSessionRecord } from '../../types/snbt';
import {
  archiveCompletedPackages,
  filterAndGroupPackages,
  getArchivedPackageIds,
  isTryOutPackage,
  toggleArchivePackage,
  type PackageListFilter,
} from '../../utils/package-organizer';
import { PackageOrganizerBar } from './PackageOrganizerBar';
import { PackageOrganizerList } from './PackageOrganizerList';

interface PackageOrganizerProps {
  packages: QuestionPackage[];
  attempts: QuizSessionRecord[];
  activePackageId: string | null;
  onSelect: (packageId: string) => void;
  onNotice: (message: string) => void;
}

function countPackages(
  packages: QuestionPackage[],
  attempts: QuizSessionRecord[],
  filter: PackageListFilter,
  now: Date,
  archivedIds: ReadonlySet<string>,
): number {
  return filterAndGroupPackages(packages, attempts, filter, now, archivedIds)
    .reduce((sum, group) => sum + group.packages.length, 0);
}

export function PackageOrganizer({
  packages,
  attempts,
  activePackageId,
  onSelect,
  onNotice,
}: PackageOrganizerProps) {
  const [filter, setFilter] = useState<PackageListFilter>({
    tab: 'latihan', status: 'active', subtest: 'ALL', query: '',
  });
  const [visibleCount, setVisibleCount] = useState(10);
  const [archivedIds, setArchivedIds] = useState(() => new Set(getArchivedPackageIds()));
  const [now] = useState(() => new Date());
  useEffect(() => {
    const refreshArchives = () => setArchivedIds(new Set(getArchivedPackageIds()));
    window.addEventListener('karsa:backup-restored', refreshArchives);
    return () => window.removeEventListener('karsa:backup-restored', refreshArchives);
  }, []);
  const completedIds = useMemo(
    () => new Set(attempts.filter((session) => session.completedAt).map((session) => session.packageId)),
    [attempts],
  );
  const groups = useMemo(
    () => filterAndGroupPackages(packages, attempts, filter, now, archivedIds),
    [packages, attempts, filter, now, archivedIds],
  );
  const latihanCount = useMemo(() => countPackages(packages, attempts, {
    tab: 'latihan', status: 'active', subtest: 'ALL', query: '',
  }, now, archivedIds), [packages, attempts, now, archivedIds]);
  const tryoutCount = useMemo(() => countPackages(packages, attempts, {
    tab: 'tryout', status: 'active', subtest: 'ALL', query: '',
  }, now, archivedIds), [packages, attempts, now, archivedIds]);
  const archivedCount = useMemo(() => countPackages(packages, attempts, {
    tab: filter.tab, status: 'archived', subtest: 'ALL', query: '',
  }, now, archivedIds), [packages, attempts, filter.tab, now, archivedIds]);
  const completedCount = useMemo(() => countPackages(packages, attempts, {
    tab: filter.tab, status: 'completed', subtest: 'ALL', query: '',
  }, now, archivedIds), [packages, attempts, filter.tab, now, archivedIds]);
  const hasAnyInTab = packages.some((pkg) =>
    (filter.tab === 'tryout') === isTryOutPackage(pkg, attempts));

  const updateFilter = (patch: Partial<PackageListFilter>) => {
    setFilter((current) => ({ ...current, ...patch }));
    setVisibleCount(10);
  };

  const handleToggleArchive = (pkg: QuestionPackage) => {
    const archived = toggleArchivePackage(pkg.id);
    setArchivedIds((current) => {
      const next = new Set(current);
      if (archived) next.add(pkg.id);
      else next.delete(pkg.id);
      return next;
    });
    onNotice(archived
      ? 'Paket disembunyikan dari daftar aktif. Riwayat dan Ulasan SRS tetap aman.'
      : 'Paket dipulihkan ke daftar aktif. Riwayat dan Ulasan SRS tetap aman.');
  };

  const handleArchiveCompleted = () => {
    const count = archiveCompletedPackages(packages, attempts, filter.tab);
    setArchivedIds(new Set(getArchivedPackageIds()));
    onNotice(`${count} paket selesai diarsipkan. Riwayat dan Ulasan SRS tetap aman.`);
  };

  return (
    <section className="col-span-2 clay-card rounded-3xl p-4 flex flex-col gap-4" aria-label="Daftar paket latihan dan Try Out">
      <header className="flex items-center justify-between gap-2">
        <h2 className="min-w-0 wrap-break-word text-base font-semibold text-(--text-primary)">Daftar Paket</h2>
        <span className="clay-inset shrink-0 rounded-full px-3 py-1 text-xs tabular-nums text-(--text-muted)">
          {filter.tab === 'latihan' ? latihanCount : tryoutCount} aktif
        </span>
      </header>
      <PackageOrganizerBar
        filter={filter}
        latihanCount={latihanCount}
        tryoutCount={tryoutCount}
        archivedCount={archivedCount}
        completedCount={completedCount}
        onChange={updateFilter}
        onArchiveCompleted={handleArchiveCompleted}
      />
      <PackageOrganizerList
        groups={groups}
        filter={filter}
        visibleCount={visibleCount}
        hasAnyInTab={hasAnyInTab}
        archivedIds={archivedIds}
        completedIds={completedIds}
        activePackageId={activePackageId}
        onSelect={(pkg) => onSelect(pkg.id)}
        onToggleArchive={handleToggleArchive}
        onLoadMore={() => setVisibleCount((count) => count + 10)}
      />
    </section>
  );
}

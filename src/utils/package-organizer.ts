import type { QuestionPackage, QuizSessionRecord, SubtestCode } from '../types/snbt';
import { normalizeSubtestCode } from './subtest-code.ts';

export type PackageTab = 'latihan' | 'tryout';
export type PackageStatus = 'active' | 'uncompleted' | 'completed' | 'archived';
export type PackageSubtestFilter = 'ALL' | SubtestCode;

export interface PackageListFilter {
  tab: PackageTab;
  status: PackageStatus;
  subtest: PackageSubtestFilter;
  query: string;
}

export interface PackageTimeGroup {
  label: 'Hari Ini' | 'Minggu Ini' | 'Lebih Lama';
  packages: QuestionPackage[];
}

const ARCHIVE_KEY = 'karsa:archived-package-ids:v1';
const SUBTESTS: readonly SubtestCode[] = ['PM', 'PU', 'PK', 'LIP', 'LBE', 'PPU', 'PBM'];

export function isTryOutPackage(
  pkg: QuestionPackage,
  _attempts: readonly QuizSessionRecord[] = [],
): boolean {
  const subtests = new Set(pkg.subtests.map((section) => section.code));
  const questionCount = pkg.subtests.reduce((sum, section) => sum + section.questions.length, 0);
  return subtests.size >= 2 || questionCount >= 30 || /try\s*-?\s*out|\bto\b/i.test(pkg.title);
}

export function getArchivedPackageIds(): string[] {
  try {
    const stored = localStorage.getItem(ARCHIVE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function saveArchivedIds(ids: string[]): void {
  try {
    localStorage.setItem(ARCHIVE_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
    // Arsip bersifat lokal dan opsional; daftar paket tetap dapat digunakan.
  }
}

export function setArchivedPackageIds(ids: readonly string[]): void {
  saveArchivedIds(ids.filter((id) => id.trim().length > 0));
}

export function toggleArchivePackage(packageId: string): boolean {
  const archived = new Set(getArchivedPackageIds());
  const shouldArchive = !archived.has(packageId);
  if (shouldArchive) archived.add(packageId);
  else archived.delete(packageId);
  saveArchivedIds([...archived]);
  return shouldArchive;
}

function getCompletedIds(attempts: readonly QuizSessionRecord[]): Set<string> {
  return new Set(attempts.filter((item) => item.completedAt).map((item) => item.packageId));
}

export function archiveCompletedPackages(
  packages: readonly QuestionPackage[],
  attempts: readonly QuizSessionRecord[],
  tab: PackageTab,
): number {
  const archived = new Set(getArchivedPackageIds());
  const completed = getCompletedIds(attempts);
  const candidates = packages.filter((pkg) =>
    (tab === 'tryout') === isTryOutPackage(pkg, attempts) &&
    completed.has(pkg.id) &&
    !archived.has(pkg.id),
  );
  candidates.forEach((pkg) => archived.add(pkg.id));
  if (candidates.length) saveArchivedIds([...archived]);
  return candidates.length;
}

function getGroupLabel(createdAt: string, now: Date): PackageTimeGroup['label'] {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return 'Lebih Lama';
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const createdDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  if (createdDay === today) return 'Hari Ini';
  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  return createdDay >= weekStart.getTime() ? 'Minggu Ini' : 'Lebih Lama';
}

function matchesQuery(pkg: QuestionPackage, query: string): boolean {
  if (!query) return true;
  const content = [pkg.title, pkg.description ?? '', ...pkg.subtests.flatMap((section) => [
    normalizeSubtestCode(section.code) ?? section.code,
    section.name,
    ...section.questions.map((question) => question.topic ?? ''),
  ])].join(' ').toLocaleLowerCase();
  return content.includes(query);
}

export function filterAndGroupPackages(
  packages: readonly QuestionPackage[],
  attempts: readonly QuizSessionRecord[],
  filter: PackageListFilter,
  now = new Date(),
  archivedIds?: ReadonlySet<string>,
): PackageTimeGroup[] {
  const archived = archivedIds ?? new Set(getArchivedPackageIds());
  const completed = getCompletedIds(attempts);
  const query = filter.query.trim().toLocaleLowerCase();
  const filtered = packages.filter((pkg) => {
    const isArchived = archived.has(pkg.id);
    const isCompleted = completed.has(pkg.id);
    const isTryout = isTryOutPackage(pkg, attempts);
    const statusMatch = filter.status === 'archived'
      ? isArchived
      : !isArchived && (filter.status === 'active' ||
        (filter.status === 'completed' ? isCompleted : !isCompleted));
    return statusMatch && (filter.tab === 'tryout') === isTryout &&
      (filter.subtest === 'ALL' || pkg.subtests.some((section) =>
        (normalizeSubtestCode(section.code) ?? section.code) === filter.subtest && section.questions.length > 0)) &&
      matchesQuery(pkg, query);
  });
  filtered.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const labels: PackageTimeGroup['label'][] = ['Hari Ini', 'Minggu Ini', 'Lebih Lama'];
  return labels.flatMap((label) => {
    const grouped = filtered.filter((pkg) => getGroupLabel(pkg.createdAt, now) === label);
    return grouped.length ? [{ label, packages: grouped }] : [];
  });
}

export const PACKAGE_SUBTEST_FILTERS: readonly PackageSubtestFilter[] = ['ALL', ...SUBTESTS];

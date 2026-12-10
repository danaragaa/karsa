import { Archive, ArchiveRestore, CheckCircle2 } from 'lucide-react';
import type { QuestionPackage } from '../../types/snbt';

interface PackageOrganizerCardProps {
  pkg: QuestionPackage;
  active: boolean;
  archived: boolean;
  completed: boolean;
  onSelect: () => void;
  onToggleArchive: () => void;
}

export function PackageOrganizerCard({
  pkg,
  active,
  archived,
  completed,
  onSelect,
  onToggleArchive,
}: PackageOrganizerCardProps) {
  const questionCount = pkg.subtests.reduce((sum, section) => sum + section.questions.length, 0);
  const subtestCount = new Set(
    pkg.subtests.filter((section) => section.questions.length > 0).map((section) => section.code),
  ).size;

  return (
    <article className={`rounded-3xl border-(--border-reading) border p-3 flex items-center gap-2 ${
      active ? 'clay-option-selected' : 'reading-surface'
    }`}>
      <button
        type="button"
        onClick={onSelect}
        aria-label={`Pilih paket ${pkg.title}`}
        className="min-h-11 min-w-0 flex-1 text-left flex flex-col justify-center gap-1"
      >
        <span className="flex items-start gap-1.5 text-sm font-semibold leading-snug text-(--text-primary)">
          <span className="min-w-0 flex-1 wrap-break-word">{pkg.title}</span>
          {active && <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-(--accent-primary)" aria-label="Paket aktif" />}
        </span>
        <span className="text-xs text-(--text-muted) tabular-nums">
          {questionCount} soal · {subtestCount} subtes
          {completed ? ' · Selesai' : ''}
        </span>
      </button>
      <button
        type="button"
        onClick={onToggleArchive}
        aria-label={`${archived ? 'Pulihkan' : 'Arsipkan'} paket ${pkg.title}`}
        className="clay-btn min-h-11 min-w-11 shrink-0 rounded-2xl px-2 flex items-center justify-center gap-1 text-[11px] font-semibold text-(--text-primary)"
      >
        {archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
        <span>{archived ? 'Pulihkan' : 'Arsipkan'}</span>
      </button>
    </article>
  );
}

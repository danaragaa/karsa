import { Layers } from 'lucide-react';
import type { QuestionPackage } from '../../types/snbt';
import { PackageManagerSheet } from './PackageManagerSheet';

interface PackageManagerBarProps {
  packages: QuestionPackage[];
  activePackage: QuestionPackage;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onSelect: (packageId: string) => void;
  onDelete: (packageId: string) => void;
}

export function PackageManagerBar({
  packages,
  activePackage,
  isOpen,
  onOpen,
  onClose,
  onSelect,
  onDelete,
}: PackageManagerBarProps) {
  return (
    <>
      <section
        className="col-span-2 clay-card px-4 py-3.5 flex items-center justify-between gap-3"
        aria-label="Kelola paket soal"
      >
        <div className="min-w-0 flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[#7B84A6]">Paket Aktif</span>
            <span className="clay-inset px-2 py-0.5 text-[11px] font-semibold text-[#5D6BFF] tabular-nums">
              {packages.length} paket
            </span>
          </div>
          <p className="text-sm font-semibold text-[#1D2042] truncate">
            {activePackage.title}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpen}
          className="clay-pill px-3 py-2 text-xs font-semibold text-[#1D2042] inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
        >
          <Layers size={14} strokeWidth={1.75} className="text-[#5D6BFF]" />
          Ganti / Kelola
        </button>
      </section>

      {isOpen && (
        <PackageManagerSheet
          packages={packages}
          activePackageId={activePackage.id}
          onSelect={onSelect}
          onDelete={onDelete}
          onClose={onClose}
        />
      )}
    </>
  );
}

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { QuestionPackage } from '../../types/snbt';

interface PackageManagerBarProps {
  packages: QuestionPackage[];
  activePackage: QuestionPackage;
  onSelect: (packageId: string) => void;
  onDelete: (packageId: string) => void;
}

export function PackageManagerBar({
  packages,
  activePackage,
  onSelect,
  onDelete,
}: PackageManagerBarProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const canDelete = packages.length > 1;
  const isConfirming = canDelete && confirmingId === activePackage.id;

  return (
    <section
      className="col-span-2 clay-card p-4 flex flex-col gap-3"
      aria-label="Kelola paket soal"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#7B84A6] tabular-nums">
          Paket Aktif ({packages.length})
        </span>
        <button
          type="button"
          disabled={!canDelete}
          title={
            canDelete
              ? 'Hapus paket aktif'
              : 'Minimal 1 paket harus tetap tersimpan'
          }
          aria-label="Hapus paket aktif"
          onClick={() =>
            setConfirmingId((prev) =>
              prev === activePackage.id ? null : activePackage.id,
            )
          }
          className="clay-btn w-8 h-8 rounded-xl flex items-center justify-center text-[#DC2626] disabled:opacity-35 disabled:pointer-events-none"
        >
          <Trash2 size={16} strokeWidth={1.75} />
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto py-4 px-3 -my-4 -mx-3">
        {packages.map((item) => {
          const isSelected = item.id === activePackage.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setConfirmingId(null);
                onSelect(item.id);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold shrink-0 ${
                isSelected ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
              }`}
            >
              {item.title}
            </button>
          );
        })}
      </div>

      {isConfirming && (
        <div className="clay-feedback-wrong rounded-2xl p-3 flex items-center justify-between gap-2">
          <span className="text-xs font-medium truncate">
            Hapus &ldquo;{activePackage.title}&rdquo;?
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmingId(null)}
              className="clay-btn px-3 py-1 text-xs font-semibold text-[#1D2042]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmingId(null);
                onDelete(activePackage.id);
              }}
              className="bg-[#DC2626] px-3 py-1 rounded-xl text-xs font-semibold text-white"
            >
              Hapus
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

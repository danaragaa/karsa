import { useMemo, useState } from 'react';
import { CheckCircle2, Search, Trash2, X } from 'lucide-react';
import type { QuestionPackage } from '../../types/snbt';

interface PackageManagerSheetProps {
  packages: QuestionPackage[];
  activePackageId: string;
  onSelect: (packageId: string) => void;
  onDelete: (packageId: string) => void;
  onClose: () => void;
}

export function PackageManagerSheet({
  packages,
  activePackageId,
  onSelect,
  onDelete,
  onClose,
}: PackageManagerSheetProps) {
  const [query, setQuery] = useState('');
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const canDelete = packages.length > 1;
  const showSearch = packages.length > 5;

  const sortedPackages = useMemo(() => {
    const indexed = packages.map((pkg, idx) => ({ pkg, idx }));
    indexed.sort((a, b) => {
      if (a.pkg.id === activePackageId) return -1;
      if (b.pkg.id === activePackageId) return 1;
      const dateCmp = b.pkg.createdAt.localeCompare(a.pkg.createdAt);
      return dateCmp !== 0 ? dateCmp : b.idx - a.idx;
    });
    return indexed.map((entry) => entry.pkg);
  }, [packages, activePackageId]);

  const filteredPackages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sortedPackages;
    return sortedPackages.filter(
      (pkg) =>
        pkg.title.toLowerCase().includes(q) ||
        pkg.subtests.some((s) => s.code.toLowerCase().includes(q)),
    );
  }, [sortedPackages, query]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pilih atau kelola paket soal"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 karsa-scrim flex items-end justify-center lg:items-center lg:justify-center lg:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="sheet-surface karsa-sheet rounded-t-[28px] w-full max-w-md max-h-[88dvh] flex flex-col lg:rounded-3xl lg:max-w-xl lg:max-h-[85vh]"
      >
        <div
          aria-hidden="true"
          className="w-9 h-1 rounded-full bg-[#7B84A6]/35 mx-auto mt-3 mb-1 shrink-0 lg:hidden"
        />
        <header className="px-5 pt-2 pb-3 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="text-base font-semibold text-[#1D2042]">Daftar Paket Soal</h2>
            <p className="text-xs text-[#7B84A6] tabular-nums">
              {packages.length} paket tersimpan di perangkat
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar paket"
            className="clay-btn w-9 h-9 rounded-full flex items-center justify-center text-[#1D2042] shrink-0"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </header>

        {showSearch && (
          <div className="px-5 pb-3 shrink-0">
            <div className="relative">
              <Search
                size={15}
                strokeWidth={1.75}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7B84A6]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari judul paket atau subtes..."
                className="reading-surface w-full pl-9 pr-3.5 py-2.5 text-sm text-[#1D2042] placeholder:text-[#7B84A6] focus:outline-none focus:ring-2 focus:ring-[#5D6BFF]/40"
              />
            </div>
          </div>
        )}

        <div className="px-5 pt-1.5 pb-[calc(1.75rem+env(safe-area-inset-bottom))] lg:pb-6 overflow-y-auto flex flex-col gap-3">
          {filteredPackages.length === 0 ? (
            <p className="reading-surface p-4 text-center text-xs text-[#7B84A6]">
              Tidak ada paket yang cocok dengan pencarianmu.
            </p>
          ) : (
            filteredPackages.map((pkg) => {
              const isActive = pkg.id === activePackageId;
              const isConfirming = canDelete && confirmingId === pkg.id;
              const questionCount = pkg.subtests.reduce((sum, s) => sum + s.questions.length, 0);
              const subtestCount = pkg.subtests.filter((s) => s.questions.length > 0).length;

              return (
                <article
                  key={pkg.id}
                  className={`rounded-[22px] p-3.5 flex flex-col gap-2.5 ${
                    isActive ? 'clay-option-selected' : 'reading-surface'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(pkg.id);
                        onClose();
                      }}
                      className="min-w-0 flex-1 text-left flex flex-col gap-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#1D2042] leading-snug">
                          {pkg.title}
                        </span>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5D6BFF] shrink-0">
                            <CheckCircle2 size={13} strokeWidth={2} />
                            Aktif
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#7B84A6] tabular-nums">
                        {questionCount} soal · {subtestCount} subtes
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={!canDelete}
                      aria-label={`Hapus paket ${pkg.title}`}
                      onClick={() =>
                        setConfirmingId((prev) => (prev === pkg.id ? null : pkg.id))
                      }
                      className="clay-pill w-8 h-8 flex items-center justify-center text-[#DC2626] shrink-0 disabled:opacity-35 disabled:pointer-events-none"
                    >
                      <Trash2 size={14} strokeWidth={2} />
                    </button>
                  </div>

                  {isConfirming && (
                    <div className="clay-feedback-wrong rounded-xl p-2.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">Hapus paket ini?</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setConfirmingId(null)}
                          className="clay-pill px-2.5 py-1 text-xs font-semibold text-[#1D2042]"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmingId(null);
                            onDelete(pkg.id);
                          }}
                          className="bg-[#DC2626] px-2.5 py-1 rounded-xl text-xs font-semibold text-white"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

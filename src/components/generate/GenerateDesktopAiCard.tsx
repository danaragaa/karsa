import { Settings } from 'lucide-react';

interface GenerateDesktopAiCardProps {
  profileName: string;
  modelName: string;
  onOpenSettings: () => void;
}

export function GenerateDesktopAiCard({
  profileName,
  modelName,
  onOpenSettings,
}: GenerateDesktopAiCardProps) {
  return (
    <section
      aria-label="Pengaturan AI dan panduan ringkas"
      className="hidden lg:flex clay-card rounded-3xl p-4 flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#5D6BFF]">
            Profil AI Aktif
          </p>
          <p className="text-sm font-semibold text-[#1D2042] truncate">{profileName}</p>
          <p className="text-xs text-(--text-muted) truncate">{modelName}</p>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          className="clay-btn min-h-11 px-3.5 rounded-2xl text-xs font-semibold text-[#1D2042] inline-flex items-center gap-1.5 shrink-0"
        >
          <Settings size={14} strokeWidth={2} className="text-[#5D6BFF]" />
          <span>Atur AI</span>
        </button>
      </div>
      <div className="clay-inset rounded-2xl p-3 text-xs leading-relaxed text-(--text-muted) flex flex-col gap-1">
        <p><strong className="text-[#1D2042]">1.</strong> Pilih topik silabus atau unggah catatan/PDF/YouTube di kiri.</p>
        <p><strong className="text-[#1D2042]">2.</strong> Gunakan Generate AI langsung atau salin prompt Mode Gratis.</p>
        <p><strong className="text-[#1D2042]">3.</strong> Simpan JSON valid agar paket muncul di Beranda.</p>
      </div>
    </section>
  );
}

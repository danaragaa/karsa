import { createPortal } from 'react-dom';
import { BookOpen, Moon, Sun, Type, X } from 'lucide-react';
import { useHardwareBackHandler } from '../../hooks/useAndroidBridge';
import { useAppearance } from '../../hooks/useAppearance';
import type { FontScale, ReadingTheme } from '../../utils/appearance';

interface AppearanceModalProps {
  onClose: () => void;
}

const THEME_OPTIONS: readonly {
  value: ReadingTheme;
  label: string;
  swatch: string;
  icon: typeof Sun;
}[] = [
  { value: 'light', label: 'Terang', swatch: 'bg-[#E4E9F7] border-[#7B84A6]/40', icon: Sun },
  { value: 'sepia', label: 'Sepia', swatch: 'bg-[#F4ECD8] border-[#B45309]/40', icon: BookOpen },
  { value: 'dark', label: 'Gelap', swatch: 'bg-[#0F172A] border-[#818CF8]/50', icon: Moon },
];

const SCALE_OPTIONS: readonly {
  value: FontScale;
  short: string;
  label: string;
}[] = [
  { value: 'sm', short: 'S', label: 'Ringkas' },
  { value: 'md', short: 'M', label: 'Standar' },
  { value: 'lg', short: 'L', label: 'Besar' },
];

export function AppearanceModal({ onClose }: AppearanceModalProps) {
  const { readingTheme, fontScale, setReadingTheme, setFontScale } = useAppearance();
  useHardwareBackHandler(true, onClose);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan tampilan baca"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1D2042]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="clay-card w-full max-w-md p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#1D2042]">Tampilan Baca</h2>
            <p className="text-xs text-[#7B84A6]">
              Sesuaikan kenyamanan mata untuk sesi belajar panjang
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan tampilan"
            className="clay-btn w-9 h-9 rounded-xl flex items-center justify-center text-[#1D2042] shrink-0"
          >
            <X size={16} strokeWidth={2} />
          </button>
        </div>

        <section className="flex flex-col gap-2" aria-label="Pilih tema warna">
          <p className="text-xs font-semibold text-[#7B84A6]">Tema Layar</p>
          <div className="grid grid-cols-3 gap-2">
            {THEME_OPTIONS.map(({ value, label, swatch, icon: Icon }) => {
              const active = readingTheme === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setReadingTheme(value)}
                  className={`py-2.5 px-2 rounded-2xl flex flex-col items-center gap-1.5 text-xs font-semibold ${
                    active ? 'clay-option-selected text-[#1D2042]' : 'clay-btn text-[#1D2042]'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full border flex items-center justify-center ${swatch}`}
                  >
                    <Icon
                      size={12}
                      strokeWidth={2}
                      className={value === 'dark' ? 'text-white' : 'text-[#1D2042]'}
                    />
                  </span>
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col gap-2" aria-label="Pilih ukuran teks">
          <p className="text-xs font-semibold text-[#7B84A6] inline-flex items-center gap-1.5">
            <Type size={13} strokeWidth={2} />
            Ukuran Teks Bacaan & Soal
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SCALE_OPTIONS.map((opt) => {
              const active = fontScale === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFontScale(opt.value)}
                  className={`py-2.5 px-2 rounded-2xl flex flex-col items-center gap-0.5 ${
                    active ? 'clay-pill-accent text-white' : 'clay-btn text-[#1D2042]'
                  }`}
                >
                  <span className="text-sm font-bold">{opt.short}</span>
                  <span className={`text-[10.5px] ${active ? 'text-white/85' : 'text-[#7B84A6]'}`}>
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="reading-surface p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5D6BFF] mb-1">
            Pratinjau Teks Soal
          </p>
          <p className="reading-scale-preview text-[#1D2042]">
            Jika semua peserta rutin berlatih 30 menit setiap hari, maka kecepatan membaca akan
            meningkat secara konsisten.
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}

import { BookOpen, Moon, Sun, Type } from 'lucide-react';
import { useHardwareBackHandler } from '../../hooks/useAndroidBridge';
import { useAppearance } from '../../hooks/useAppearance';
import type { FontScale, ReadingTheme } from '../../utils/appearance';
import { BottomSheet } from './BottomSheet';

interface AppearanceModalProps {
  onClose: () => void;
}

const THEME_OPTIONS: readonly {
  value: ReadingTheme;
  label: string;
  bg: string;
  border: string;
  iconColor: string;
  icon: typeof Sun;
}[] = [
  { value: 'light', label: 'Terang', bg: '#EEF2FF', border: '#C7D2FE', iconColor: '#4338CA', icon: Sun },
  { value: 'sepia', label: 'Sepia', bg: '#F4ECD8', border: '#D6C3A5', iconColor: '#6B4C35', icon: BookOpen },
  { value: 'dark', label: 'Gelap', bg: '#0F172A', border: '#334155', iconColor: '#E2E8F0', icon: Moon },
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

  return (
    <BottomSheet
      ariaLabel="Pengaturan tampilan baca"
      title="Tampilan Baca"
      subtitle="Sesuaikan kenyamanan mata untuk sesi belajar panjang"
      desktopSize="md"
      onClose={onClose}
    >
      <section className="flex flex-col gap-2" aria-label="Pilih tema warna">
        <p className="text-xs font-semibold text-[#7B84A6]">Tema Layar</p>
        <div className="grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map(({ value, label, bg, border, iconColor, icon: Icon }) => {
            const active = readingTheme === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setReadingTheme(value)}
                className={`py-3 px-2 rounded-2xl flex flex-col items-center gap-1.5 text-xs font-semibold ${
                  active ? 'clay-option-selected text-[#1D2042]' : 'clay-btn text-[#1D2042]'
                }`}
              >
                <span
                  className="w-7 h-7 rounded-full border flex items-center justify-center"
                  style={{ backgroundColor: bg, borderColor: border }}
                >
                  <Icon size={13} strokeWidth={2.2} style={{ color: iconColor }} />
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
          Ukuran Teks Bacaan &amp; Soal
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
    </BottomSheet>
  );
}

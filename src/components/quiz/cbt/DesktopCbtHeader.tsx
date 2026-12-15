import { LogOut, Maximize2, Minimize2, PenTool, Smartphone } from 'lucide-react';
import type { SubtestCode } from '../../../types/snbt';
import type { FontScale } from '../../../utils/appearance';
import { useFullscreenState } from './cbt-fullscreen';

interface DesktopCbtHeaderProps {
  questionNumber: number;
  totalQuestions: number;
  subtestCode: SubtestCode;
  subtestName: string;
  isSimulation: boolean;
  fontScale: FontScale;
  hasScratch: boolean;
  onFontScaleChange: (scale: FontScale) => void;
  onOpenScratchpad: () => void;
  onToggleCompactMode: () => void;
  onExit: () => void;
}

const FONT_CONTROLS: readonly { scale: FontScale; label: string; aria: string }[] = [
  { scale: 'sm', label: 'A-', aria: 'Perkecil ukuran huruf' },
  { scale: 'md', label: 'A', aria: 'Ukuran huruf standar' },
  { scale: 'lg', label: 'A+', aria: 'Perbesar ukuran huruf' },
];

export function DesktopCbtHeader({
  questionNumber,
  totalQuestions,
  subtestCode,
  subtestName,
  isSimulation,
  fontScale,
  hasScratch,
  onFontScaleChange,
  onOpenScratchpad,
  onToggleCompactMode,
  onExit,
}: DesktopCbtHeaderProps) {
  const { isFullscreen, toggleFullscreen } = useFullscreenState();

  return (
    <header className="clay-card rounded-3xl px-4 py-3 flex items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <span className="clay-accent px-3.5 py-2 rounded-2xl text-xs font-bold tracking-wide text-white tabular-nums shrink-0">
          SOAL NO. {questionNumber}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#1D2042] truncate">{subtestName}</p>
          <p className="text-[11px] font-medium text-(--text-muted) tabular-nums truncate">
            {subtestCode} · {questionNumber} dari {totalQuestions} soal
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div
          role="group"
          aria-label="Kontrol ukuran huruf"
          className="clay-inset p-1 rounded-2xl flex items-center gap-1"
        >
          {FONT_CONTROLS.map((ctrl) => {
            const active = fontScale === ctrl.scale;
            return (
              <button
                key={ctrl.scale}
                type="button"
                aria-pressed={active}
                aria-label={ctrl.aria}
                onClick={() => onFontScaleChange(ctrl.scale)}
                className={`min-h-11 min-w-11 px-2.5 rounded-xl text-xs font-bold ${
                  active ? 'clay-pill-accent text-white' : 'text-[#1D2042]'
                }`}
              >
                {ctrl.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenScratchpad}
          aria-label="Buka Kertas Buram"
          className="relative clay-btn min-h-11 min-w-11 rounded-2xl flex items-center justify-center text-[#1D2042]"
        >
          <PenTool size={16} strokeWidth={2} />
          {hasScratch && (
            <span
              aria-hidden="true"
              className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#5D6BFF]"
            />
          )}
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-pressed={isFullscreen}
          aria-label={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
          title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
          className="clay-btn min-h-11 min-w-11 px-3 rounded-2xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#1D2042]"
        >
          {isFullscreen ? <Minimize2 size={15} strokeWidth={2} /> : <Maximize2 size={15} strokeWidth={2} />}
          <span className="hidden xl:inline">
            {isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleCompactMode}
          aria-label="Beralih ke tampilan ringkas"
          title="Tampilan ringkas"
          className="clay-btn min-h-11 min-w-11 rounded-2xl flex items-center justify-center text-[#1D2042]"
        >
          <Smartphone size={16} strokeWidth={2} />
        </button>

        <button
          type="button"
          onClick={onExit}
          aria-label={isSimulation ? 'Keluar simulasi' : 'Keluar sesi'}
          className="clay-btn min-h-11 px-3.5 rounded-2xl inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D2042]"
        >
          <LogOut size={15} strokeWidth={2} />
          <span>Keluar</span>
        </button>
      </div>
    </header>
  );
}

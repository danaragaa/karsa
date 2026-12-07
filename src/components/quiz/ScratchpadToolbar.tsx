import { Eraser, PenTool, Trash2, Undo2 } from 'lucide-react';
import type { ScratchColorSlot, ScratchTool } from '../../utils/scratchpad-strokes';

interface ScratchpadToolbarProps {
  tool: ScratchTool;
  colorSlot: ScratchColorSlot;
  palette: readonly [string, string, string];
  canUndo: boolean;
  onSelectTool: (tool: ScratchTool) => void;
  onSelectColor: (slot: ScratchColorSlot) => void;
  onUndo: () => void;
  onClear: () => void;
}

const COLOR_SLOTS: readonly { slot: ScratchColorSlot; label: string }[] = [
  { slot: 0, label: 'Tinta utama' },
  { slot: 1, label: 'Tinta biru' },
  { slot: 2, label: 'Tinta merah' },
];

export function ScratchpadToolbar({
  tool,
  colorSlot,
  palette,
  canUndo,
  onSelectTool,
  onSelectColor,
  onUndo,
  onClear,
}: ScratchpadToolbarProps) {
  return (
    <footer className="relative z-10 max-w-md w-full mx-auto px-3 safe-bottom pb-3 pointer-events-none">
      <div
        role="toolbar"
        aria-label="Alat Kertas Buram"
        className="clay-card pointer-events-auto p-2 flex flex-col gap-1.5 w-full"
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Pena"
            aria-pressed={tool === 'pen'}
            onClick={() => onSelectTool('pen')}
            className={`flex-1 min-h-11 min-w-11 px-2.5 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-semibold ${
              tool === 'pen' ? 'clay-pill-accent text-white' : 'clay-btn text-[#1D2042]'
            }`}
          >
            <PenTool size={16} strokeWidth={2} className="shrink-0" />
            <span>Pena</span>
          </button>
          <button
            type="button"
            aria-label="Penghapus"
            aria-pressed={tool === 'eraser'}
            onClick={() => onSelectTool('eraser')}
            className={`flex-1 min-h-11 min-w-11 px-2.5 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-semibold ${
              tool === 'eraser' ? 'clay-pill-accent text-white' : 'clay-btn text-[#1D2042]'
            }`}
          >
            <Eraser size={16} strokeWidth={2} className="shrink-0" />
            <span>Hapus</span>
          </button>
          <button
            type="button"
            disabled={!canUndo}
            aria-label="Batalkan coretan terakhir"
            onClick={onUndo}
            className="clay-btn min-h-11 min-w-11 rounded-2xl flex items-center justify-center text-[#1D2042] shrink-0 disabled:opacity-40"
          >
            <Undo2 size={17} strokeWidth={2} />
          </button>
          <button
            type="button"
            disabled={!canUndo}
            aria-label="Hapus semua coretan"
            onClick={onClear}
            className="clay-btn min-h-11 min-w-11 rounded-2xl flex items-center justify-center text-[#DC2626] shrink-0 disabled:opacity-40"
          >
            <Trash2 size={17} strokeWidth={2} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-[11px] font-semibold text-[#7B84A6]">Warna Tinta</span>
          <div className="flex items-center gap-1.5">
            {COLOR_SLOTS.map(({ slot, label }) => {
              const active = tool === 'pen' && colorSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  aria-label={label}
                  aria-pressed={active}
                  onClick={() => {
                    onSelectTool('pen');
                    onSelectColor(slot);
                  }}
                  className={`min-h-11 min-w-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    active ? 'clay-option-selected' : 'clay-pill'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full border-2"
                    style={{
                      backgroundColor: palette[slot],
                      borderColor: active ? '#5D6BFF' : 'rgba(123, 132, 166, 0.35)',
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Grid3x3, Layers, X } from 'lucide-react';
import { useHardwareBackHandler } from '../../hooks/useAndroidBridge';
import { useAppearance } from '../../hooks/useAppearance';
import type { ReadingTheme } from '../../utils/appearance';
import {
  clampUnit,
  drawStrokeOnContext,
  renderStrokesToCanvas,
  type ScratchColorSlot,
  type ScratchStroke,
  type ScratchTool,
} from '../../utils/scratchpad-strokes';
import { ScratchpadToolbar } from './ScratchpadToolbar';

interface ScratchpadOverlayProps {
  questionNumber: number;
  strokes: ScratchStroke[];
  onAddStroke: (stroke: ScratchStroke) => void;
  onUndo: () => void;
  onClear: () => void;
  onClose: () => void;
}

const THEME_PALETTES: Record<ReadingTheme, readonly [string, string, string]> = {
  light: ['#1D2042', '#4F46E5', '#DC2626'],
  sepia: ['#2C2218', '#4338CA', '#B91C1C'],
  dark: ['#F8FAFF', '#818CF8', '#FB7185'],
};

const OVERLAY_BG: Record<ReadingTheme, string> = {
  light: 'rgba(228, 233, 247, 0.36)',
  sepia: 'rgba(244, 236, 216, 0.38)',
  dark: 'rgba(15, 23, 42, 0.44)',
};

const PAPER_BG: Record<ReadingTheme, { bg: string; dot: string }> = {
  light: { bg: '#F8FAFF', dot: 'rgba(123, 132, 166, 0.28)' },
  sepia: { bg: '#FBF6E9', dot: 'rgba(130, 106, 78, 0.28)' },
  dark: { bg: '#162032', dot: 'rgba(148, 163, 184, 0.24)' },
};

export function ScratchpadOverlay({
  questionNumber,
  strokes,
  onAddStroke,
  onUndo,
  onClear,
  onClose,
}: ScratchpadOverlayProps) {
  const { readingTheme } = useAppearance();
  const [tool, setTool] = useState<ScratchTool>('pen');
  const [colorSlot, setColorSlot] = useState<ScratchColorSlot>(0);
  const [bgMode, setBgMode] = useState<'overlay' | 'paper'>('overlay');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const activePointerIdRef = useRef<number | null>(null);
  const draftStrokeRef = useRef<ScratchStroke | null>(null);
  const strokesRef = useRef(strokes);
  const palette = THEME_PALETTES[readingTheme];
  const paletteRef = useRef(palette);

  useHardwareBackHandler(true, onClose);

  const paintCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const { width, height } = sizeRef.current;
    if (!ctx || width <= 0 || height <= 0) return;
    renderStrokesToCanvas(ctx, strokesRef.current, width, height, paletteRef.current);
    if (draftStrokeRef.current) {
      drawStrokeOnContext(ctx, draftStrokeRef.current, width, height, paletteRef.current);
    }
  }, []);

  useEffect(() => {
    strokesRef.current = strokes;
    paletteRef.current = palette;
    paintCanvas();
  }, [strokes, palette, paintCanvas]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      sizeRef.current = { width: rect.width, height: rect.height };
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintCanvas();
    };
    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [paintCanvas]);

  const toNormalizedPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: clampUnit(rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0),
      y: clampUnit(rect.height > 0 ? (e.clientY - rect.top) / rect.height : 0),
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    draftStrokeRef.current = {
      tool,
      colorSlot,
      widthRatio: tool === 'eraser' ? 0.055 : 0.007,
      points: [toNormalizedPoint(e)],
    };
    paintCanvas();
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerId !== activePointerIdRef.current || !draftStrokeRef.current) return;
    const pt = toNormalizedPoint(e);
    const pts = draftStrokeRef.current.points;
    const last = pts[pts.length - 1];
    if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 0.0015) return;
    pts.push(pt);
    paintCanvas();
  };

  const finishPointer = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerId !== activePointerIdRef.current) return;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    const finished = draftStrokeRef.current;
    activePointerIdRef.current = null;
    draftStrokeRef.current = null;
    if (finished && finished.points.length > 0) onAddStroke(finished);
    else paintCanvas();
  };

  if (typeof document === 'undefined') return null;

  const paperStyle: CSSProperties =
    bgMode === 'paper'
      ? {
          backgroundColor: PAPER_BG[readingTheme].bg,
          backgroundImage: `linear-gradient(to right, ${PAPER_BG[readingTheme].dot} 1px, transparent 1px), linear-gradient(to bottom, ${PAPER_BG[readingTheme].dot} 1px, transparent 1px)`,
          backgroundSize: '22px 22px',
        }
      : { backgroundColor: OVERLAY_BG[readingTheme] };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Kertas Buram soal ${questionNumber}`}
      className="fixed inset-0 z-50 flex flex-col"
      style={paperStyle}
    >
      <header className="relative z-10 max-w-md w-full mx-auto px-3 safe-top pt-2 flex items-center justify-between gap-2 pointer-events-none">
        <span className="clay-card pointer-events-auto px-3 py-2 text-xs font-semibold text-[#1D2042] tabular-nums whitespace-nowrap">
          Kertas Buram · #{questionNumber}
        </span>
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            aria-label={bgMode === 'overlay' ? 'Ganti latar ke Kertas Kotak' : 'Ganti latar ke Tembus Pandang'}
            onClick={() => setBgMode((prev) => (prev === 'overlay' ? 'paper' : 'overlay'))}
            className="clay-btn min-h-[44px] px-2.5 text-xs font-semibold text-[#1D2042] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            {bgMode === 'overlay' ? <Grid3x3 size={15} /> : <Layers size={15} />}
            {bgMode === 'overlay' ? 'Kertas Kotak' : 'Tembus Pandang'}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kertas Buram"
            className="clay-btn w-11 h-11 rounded-full flex items-center justify-center text-[#1D2042]"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>
      </header>

      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
        className="flex-1 w-full h-full touch-none select-none cursor-crosshair"
      />

      <ScratchpadToolbar
        tool={tool}
        colorSlot={colorSlot}
        palette={palette}
        canUndo={strokes.length > 0}
        onSelectTool={setTool}
        onSelectColor={setColorSlot}
        onUndo={onUndo}
        onClear={onClear}
      />
    </div>,
    document.body,
  );
}

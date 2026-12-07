export interface ScratchPoint {
  x: number;
  y: number;
}

export type ScratchTool = 'pen' | 'eraser';
export type ScratchColorSlot = 0 | 1 | 2;

export interface ScratchStroke {
  tool: ScratchTool;
  colorSlot: ScratchColorSlot;
  widthRatio: number;
  points: ScratchPoint[];
}

export type ScratchpadMap = Record<string, ScratchStroke[]>;

export function clampUnit(val: number): number {
  return Number.isFinite(val) ? Math.max(0, Math.min(1, val)) : 0;
}

export function normalizeStroke(stroke: ScratchStroke): ScratchStroke {
  return {
    ...stroke,
    points: stroke.points.map((pt) => ({ x: clampUnit(pt.x), y: clampUnit(pt.y) })),
  };
}

export function appendStroke(
  map: ScratchpadMap,
  questionId: string,
  stroke: ScratchStroke,
): ScratchpadMap {
  if (!questionId || stroke.points.length === 0) return map;
  const prev = map[questionId] ?? [];
  return { ...map, [questionId]: [...prev, normalizeStroke(stroke)] };
}

export function undoLastStroke(map: ScratchpadMap, questionId: string): ScratchpadMap {
  const prev = map[questionId];
  if (!prev || prev.length === 0) return map;
  if (prev.length === 1) {
    const next = { ...map };
    delete next[questionId];
    return next;
  }
  return { ...map, [questionId]: prev.slice(0, -1) };
}

export function clearQuestionStrokes(map: ScratchpadMap, questionId: string): ScratchpadMap {
  if (!map[questionId]) return map;
  const next = { ...map };
  delete next[questionId];
  return next;
}

export function hasQuestionStrokes(map: ScratchpadMap, questionId: string | null): boolean {
  return Boolean(questionId && (map[questionId]?.length ?? 0) > 0);
}

export function drawStrokeOnContext(
  ctx: CanvasRenderingContext2D,
  stroke: ScratchStroke,
  width: number,
  height: number,
  palette: readonly [string, string, string],
): void {
  if (stroke.points.length === 0 || width <= 0 || height <= 0) return;
  const lineWidth = Math.max(
    stroke.tool === 'eraser' ? 20 : 2.5,
    Math.min(width, height) * stroke.widthRatio,
  );
  const color = palette[stroke.colorSlot] ?? palette[0];

  ctx.save();
  ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const first = stroke.points[0];
  if (stroke.points.length === 1) {
    ctx.beginPath();
    ctx.arc(first.x * width, first.y * height, lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(first.x * width, first.y * height);
    for (let i = 1; i < stroke.points.length; i += 1) {
      const prev = stroke.points[i - 1];
      const cur = stroke.points[i];
      const px = prev.x * width;
      const py = prev.y * height;
      ctx.quadraticCurveTo(px, py, (px + cur.x * width) / 2, (py + cur.y * height) / 2);
    }
    const last = stroke.points[stroke.points.length - 1];
    ctx.lineTo(last.x * width, last.y * height);
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';
}

export function renderStrokesToCanvas(
  ctx: CanvasRenderingContext2D,
  strokes: readonly ScratchStroke[],
  width: number,
  height: number,
  palette: readonly [string, string, string],
): void {
  ctx.clearRect(0, 0, width, height);
  for (const stroke of strokes) {
    drawStrokeOnContext(ctx, stroke, width, height, palette);
  }
  ctx.globalCompositeOperation = 'source-over';
}

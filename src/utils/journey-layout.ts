export const TRACK_WIDTH = 88;
export const NODE_ANCHOR_SIZE = 44;
export const NODE_ACTIVE_RING_PX = 3;
export const NODE_X_PATTERN = [44, 60, 44, 28] as const;

export interface JourneyPoint {
  x: number;
  y: number;
}

export function getNodeCenterX(offsetIndex: number): number {
  return NODE_X_PATTERN[offsetIndex % NODE_X_PATTERN.length];
}

export function buildBezierSegmentPath(p1: JourneyPoint, p2: JourneyPoint): string {
  const midY = (p1.y + p2.y) / 2;
  return `M ${p1.x} ${p1.y} C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${p2.y}`;
}

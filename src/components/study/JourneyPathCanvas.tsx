import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  buildBezierSegmentPath,
  TRACK_WIDTH,
  type JourneyPoint,
} from '../../utils/journey-layout';
import type { JourneyNode } from '../../utils/learning-journey-builder';
import { JourneyNodeRow } from './JourneyNodeRow';

interface JourneyPathCanvasProps {
  nodes: readonly JourneyNode[];
  onOpenStep: (parentItemId: string, subStepId: string) => void;
  onPracticeChapter: (subtest: string, focusTitle: string) => void;
}

interface MeasuredMetrics {
  height: number;
  points: JourneyPoint[];
}

function areMetricsEqual(a: MeasuredMetrics, b: MeasuredMetrics): boolean {
  if (Math.abs(a.height - b.height) > 0.5) return false;
  if (a.points.length !== b.points.length) return false;
  for (let i = 0; i < a.points.length; i += 1) {
    if (
      Math.abs(a.points[i].x - b.points[i].x) > 0.5 ||
      Math.abs(a.points[i].y - b.points[i].y) > 0.5
    ) {
      return false;
    }
  }
  return true;
}

export function JourneyPathCanvas({
  nodes,
  onOpenStep,
  onPracticeChapter,
}: JourneyPathCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [metrics, setMetrics] = useState<MeasuredMetrics>({ height: 0, points: [] });

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const anchorMap = new Map<string, Element>();
    container.querySelectorAll('[data-journey-anchor]').forEach((el) => {
      const id = el.getAttribute('data-journey-anchor');
      if (id) anchorMap.set(id, el);
    });

    const points: JourneyPoint[] = [];
    for (const node of nodes) {
      const el = anchorMap.get(node.id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      points.push({
        x: r.left - containerRect.left + r.width / 2,
        y: r.top - containerRect.top + r.height / 2,
      });
    }

    const next: MeasuredMetrics = { height: containerRect.height, points };
    setMetrics((prev) => (areMetricsEqual(prev, next) ? prev : next));
  }, [nodes]);

  useLayoutEffect(() => {
    measure();
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  if (nodes.length === 0) return null;

  const canDrawSvg = metrics.height > 0 && metrics.points.length === nodes.length;

  return (
    <div ref={containerRef} className="relative w-full pt-4">
      {canDrawSvg && (
        <svg
          width={TRACK_WIDTH}
          height={metrics.height}
          viewBox={`0 0 ${TRACK_WIDTH} ${metrics.height}`}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0"
        >
          {nodes.slice(0, -1).map((curr, idx) => {
            const next = nodes[idx + 1];
            const p1 = metrics.points[idx];
            const p2 = metrics.points[idx + 1];
            const isDoneSegment =
              next.status === 'done' ||
              next.status === 'unlocked' ||
              (curr.status === 'done' && next.status === 'active');

            return (
              <path
                key={`${curr.id}->${next.id}`}
                d={buildBezierSegmentPath(p1, p2)}
                fill="none"
                stroke={isDoneSegment ? 'var(--accent-primary)' : 'var(--text-muted)'}
                strokeOpacity={isDoneSegment ? 0.85 : 0.28}
                strokeWidth={3}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      )}

      <div className="relative z-10 flex flex-col gap-2">
        {nodes.map((node) => (
          <JourneyNodeRow
            key={node.id}
            node={node}
            onOpenStep={onOpenStep}
            onPracticeChapter={onPracticeChapter}
          />
        ))}
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { ChevronRight, TrendingDown, TrendingUp } from 'lucide-react';
import type { QuizSessionRecord } from '../../types/snbt';
import {
  buildAccuracyTrend,
  type HistoryModeFilter,
} from '../../utils/history-analytics';
import { formatPaceSeconds } from '../../utils/pacing-benchmark';

interface AccuracyTrendCardProps {
  sessions: QuizSessionRecord[];
  modeFilter: HistoryModeFilter;
  onOpenSession: (sessionId: number) => void;
}

const SVG_W = 300;
const SVG_H = 132;
const PAD_L = 30;
const PAD_R = 14;
const PAD_T = 14;
const PAD_B = 24;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;

function yForPct(pct: number): number {
  const clamped = Math.max(0, Math.min(100, pct));
  return PAD_T + PLOT_H * (1 - clamped / 100);
}

export function AccuracyTrendCard({
  sessions,
  modeFilter,
  onOpenSession,
}: AccuracyTrendCardProps) {
  const trend = useMemo(
    () => buildAccuracyTrend(sessions, modeFilter, 12),
    [sessions, modeFilter],
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  if (trend.points.length < 2) {
    const single = trend.points[0] ?? null;
    return (
      <section className="clay-card p-4 flex flex-col gap-2.5" aria-label="Tren akurasi">
        <div className="flex items-center gap-2">
          <span className="clay-inset w-8 h-8 rounded-xl flex items-center justify-center text-[#5D6BFF]">
            <TrendingUp size={16} strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[#1D2042]">Tren Akurasi</h2>
            <p className="text-[11px] text-[#7B84A6]">Maksimal 12 sesi terakhir</p>
          </div>
        </div>
        <p className="reading-surface p-3.5 text-xs leading-relaxed text-[#7B84A6]">
          {single
            ? `Baru tercatat 1 sesi (${single.accuracyPct}% · ${single.dateLabel}). Selesaikan 1 sesi lagi untuk mulai melihat grafik tren akurasimu.`
            : 'Selesaikan minimal 2 sesi untuk memantau grafik perkembangan akurasimu.'}
        </p>
      </section>
    );
  }

  const coords = trend.points.map((pt, idx) => {
    const x =
      trend.points.length === 1
        ? PAD_L + PLOT_W / 2
        : PAD_L + (idx / (trend.points.length - 1)) * PLOT_W;
    return { pt, x, y: yForPct(pt.accuracyPct) };
  });

  const matchedIdx = selectedKey !== null ? coords.findIndex((c) => c.pt.key === selectedKey) : -1;
  const currentIdx = matchedIdx >= 0 ? matchedIdx : coords.length - 1;
  const active = coords[currentIdx];
  const polylinePts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const baseY = PAD_T + PLOT_H;
  const areaPath = `M ${coords[0].x.toFixed(1)} ${baseY} ${coords.map((c) => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')} L ${coords[coords.length - 1].x.toFixed(1)} ${baseY} Z`;
  const target75Y = yForPct(75);
  const delta = trend.deltaPct ?? 0;

  const selectNearestByClientX = (svg: SVGSVGElement, clientX: number) => {
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || coords.length === 0) return;
    const svgX = ((clientX - rect.left) / rect.width) * SVG_W;
    let nearest = coords[0];
    let bestDist = Math.abs(svgX - nearest.x);
    for (let i = 1; i < coords.length; i += 1) {
      const dist = Math.abs(svgX - coords[i].x);
      if (dist < bestDist) { bestDist = dist; nearest = coords[i]; }
    }
    setSelectedKey(nearest.pt.key);
  };

  return (
    <section className="clay-card p-4 flex flex-col gap-3" aria-label="Grafik tren akurasi">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="clay-inset w-8 h-8 rounded-xl flex items-center justify-center text-[#5D6BFF] shrink-0">
            {delta < 0 ? <TrendingDown size={16} strokeWidth={2} /> : <TrendingUp size={16} strokeWidth={2} />}
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#1D2042]">Tren Akurasi</h2>
            <p className="text-[11px] text-[#7B84A6] tabular-nums">
              {trend.points.length} sesi terakhir · ketuk titik untuk detail
            </p>
          </div>
        </div>
        {trend.deltaPct !== null && (
          <span
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold tabular-nums shrink-0 ${
              delta > 0
                ? 'clay-feedback-correct'
                : delta < 0
                  ? 'clay-feedback-wrong'
                  : 'clay-inset text-[#7B84A6]'
            }`}
          >
            {delta > 0 ? `+${delta}%` : `${delta}%`}
          </span>
        )}
      </div>

      <div className="reading-surface p-2.5">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-auto overflow-visible touch-pan-y cursor-pointer"
          role="img"
          aria-label="Grafik garis akurasi"
          onClick={(e) => selectNearestByClientX(e.currentTarget, e.clientX)}
        >
          <defs>
            <linearGradient id="karsa-trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5D6BFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#5D6BFF" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0, 50, 100].map((tick) => {
            const y = yForPct(tick);
            return (
              <g key={tick}>
                <line x1={PAD_L} y1={y} x2={SVG_W - PAD_R} y2={y} stroke="var(--border-reading)" strokeWidth="1" />
                <text x={PAD_L - 6} y={y + 3} textAnchor="end" fontSize="9" fill="var(--text-muted)">
                  {tick}%
                </text>
              </g>
            );
          })}

          <line x1={PAD_L} y1={target75Y} x2={SVG_W - PAD_R} y2={target75Y} stroke="#16A34A" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="3 3" />
          <text x={SVG_W - PAD_R} y={target75Y - 3} textAnchor="end" fontSize="8.5" fill="#16A34A">Target 75%</text>

          <path d={areaPath} fill="url(#karsa-trend-fill)" />
          <polyline fill="none" stroke="#5D6BFF" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" points={polylinePts} />
          <line x1={active.x} y1={PAD_T} x2={active.x} y2={baseY} stroke="#5D6BFF" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="2 2" />

          {coords.map(({ pt, x, y }, idx) => {
            const isSelected = pt.key === active.pt.key;
            const left = idx === 0 ? 0 : (coords[idx - 1].x + x) / 2;
            const right = idx === coords.length - 1 ? SVG_W : (x + coords[idx + 1].x) / 2;
            return (
              <g key={pt.key}>
                <circle cx={x} cy={y} r={isSelected ? 5 : 3.25} fill={isSelected ? '#5D6BFF' : 'var(--bg-reading)'} stroke="#5D6BFF" strokeWidth="2" />
                <rect
                  x={left}
                  y={0}
                  width={Math.max(1, right - left)}
                  height={SVG_H}
                  fill="transparent"
                  role="button"
                  tabIndex={0}
                  aria-label={`Sesi ${pt.dateLabel}: ${pt.accuracyPct}%`}
                  aria-pressed={isSelected}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedKey(pt.key); }
                    else if (e.key === 'ArrowLeft' && currentIdx > 0) { e.preventDefault(); setSelectedKey(coords[currentIdx - 1].pt.key); }
                    else if (e.key === 'ArrowRight' && currentIdx < coords.length - 1) { e.preventDefault(); setSelectedKey(coords[currentIdx + 1].pt.key); }
                  }}
                />
              </g>
            );
          })}

          <text x={coords[0].x} y={SVG_H - 5} textAnchor="start" fontSize="9" fill="var(--text-muted)">{coords[0].pt.dateLabel}</text>
          <text x={coords[coords.length - 1].x} y={SVG_H - 5} textAnchor="end" fontSize="9" fill="var(--text-muted)">{coords[coords.length - 1].pt.dateLabel}</text>
        </svg>
      </div>

      <div className="reading-surface px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#1D2042] truncate">{active.pt.packageTitle}</p>
          <p className="text-[11px] text-[#7B84A6] tabular-nums">
            {active.pt.dateLabel} · <strong className="text-[#5D6BFF]">{active.pt.accuracyPct}%</strong> ·{' '}
            {formatPaceSeconds(active.pt.avgSecPerQuestion)}/soal ({active.pt.totalQuestions} soal)
          </p>
        </div>
        {active.pt.sessionId !== null && (
          <button
            type="button"
            onClick={() => onOpenSession(active.pt.sessionId!)}
            aria-label="Buka pembahasan sesi terpilih"
            className="clay-pill min-h-11 px-3 py-1.5 text-xs font-semibold text-[#5D6BFF] inline-flex items-center gap-0.5 shrink-0"
          >
            Buka
            <ChevronRight size={13} />
          </button>
        )}
      </div>
    </section>
  );
}

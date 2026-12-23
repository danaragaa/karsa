import { Check, Flag, PenLine, Play, Sparkles, Trophy } from 'lucide-react';
import {
  getNodeCenterX,
  NODE_ANCHOR_SIZE,
  TRACK_WIDTH,
} from '../../utils/journey-layout';
import type { JourneyNode } from '../../utils/learning-journey-builder';

interface JourneyNodeRowProps {
  node: JourneyNode;
  onOpenStep: (parentItemId: string, subStepId: string) => void;
  onPracticeChapter: (subtest: string, focusTitle: string) => void;
}

export function JourneyNodeRow({
  node,
  onOpenStep,
  onPracticeChapter,
}: JourneyNodeRowProps) {
  const isActive = node.kind === 'step' && node.status === 'active';
  const isDone = node.kind === 'step' && node.status === 'done';
  const isTrophy = node.kind === 'trophy';
  const isPractice = node.kind === 'practice';
  const isMilestone = node.kind === 'milestone';
  const isUnlockedTrophy = isTrophy && node.status === 'unlocked';

  const cx = getNodeCenterX(node.offsetIndex);
  const marginLeftPx = cx - NODE_ANCHOR_SIZE / 2;

  const renderBadge = () => {
    if (isMilestone) {
      return (
        <span className="w-10 h-10 rounded-2xl flex items-center justify-center bg-(--fb-doubt-bg) border-2 border-(--fb-doubt-border) text-(--fb-doubt-text)">
          <Flag size={17} strokeWidth={2.2} />
        </span>
      );
    }
    if (isPractice) {
      return (
        <span
          className={`w-10 h-10 rounded-2xl flex items-center justify-center border-2 ${
            node.status === 'done'
              ? 'bg-(--accent-primary) border-(--accent-primary) text-white'
              : 'bg-(--bg-reading) border-(--border-reading) text-(--accent-primary)'
          }`}
        >
          <PenLine size={17} strokeWidth={2.2} />
        </span>
      );
    }
    if (isTrophy) {
      return (
        <span
          className={`w-10 h-10 rounded-2xl flex items-center justify-center border-2 ${
            isUnlockedTrophy
              ? 'bg-(--fb-doubt-bg) border-(--fb-doubt-border) text-(--fb-doubt-text) ring-3 ring-(--fb-doubt-border)/25'
              : 'bg-(--bg-canvas) border-(--border-reading) text-(--text-muted)'
          }`}
        >
          <Trophy size={17} strokeWidth={2.2} />
        </span>
      );
    }
    if (isActive) {
      return (
        <span className="w-11 h-11 rounded-full flex items-center justify-center bg-(--accent-primary) text-white border-2 border-white/75 ring-3 ring-(--accent-primary)/30">
          {node.sourceBadge === 'AI Tutor' ? (
            <Sparkles size={19} strokeWidth={2.2} />
          ) : (
            <Play size={19} strokeWidth={2.2} className="ml-0.5" />
          )}
        </span>
      );
    }
    if (isDone) {
      return (
        <span className="w-10 h-10 rounded-full flex items-center justify-center bg-(--accent-primary) text-white border border-(--accent-primary)">
          <Check size={17} strokeWidth={2.5} />
        </span>
      );
    }
    return (
      <span className="w-10 h-10 rounded-full flex items-center justify-center bg-(--bg-reading) border-2 border-(--border-reading) text-(--text-muted)">
        {node.sourceBadge === 'AI Tutor' ? (
          <Sparkles size={15} strokeWidth={2} />
        ) : (
          <Play size={15} strokeWidth={2} className="ml-0.5" />
        )}
      </span>
    );
  };

  const handleRowClick = () => {
    if (node.kind === 'step' && node.parentItemId && node.subStepId) {
      onOpenStep(node.parentItemId, node.subStepId);
    } else if (node.kind === 'practice') {
      onPracticeChapter(node.targetSubtest ?? 'PK', node.focusTitle ?? node.label);
    }
  };

  const isInteractive = node.kind === 'step' || node.kind === 'practice';
  const subtestSummary =
    node.subtestCodes && node.subtestCodes.length > 0
      ? node.subtestCodes.length >= 7
        ? 'Semua Subtes'
        : node.subtestCodes.join(' · ')
      : '';

  return (
    <div className={`flex items-center ${isActive ? 'py-2' : 'py-1'}`}>
      <div
        className="shrink-0 flex items-center"
        style={{ width: `${TRACK_WIDTH}px` }}
      >
        {isInteractive ? (
          <button
            type="button"
            data-journey-anchor={node.id}
            aria-label={node.label}
            onClick={handleRowClick}
            className="min-h-11 min-w-11 w-11 h-11 flex items-center justify-center shrink-0 transition-transform active:scale-95"
            style={{ marginLeft: `${marginLeftPx}px` }}
          >
            {renderBadge()}
          </button>
        ) : (
          <div
            data-journey-anchor={node.id}
            className="min-h-11 min-w-11 w-11 h-11 flex items-center justify-center shrink-0"
            style={{ marginLeft: `${marginLeftPx}px` }}
          >
            {renderBadge()}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 pl-2 pr-1">
        {isActive ? (
          <div className="clay-card rounded-2xl border border-(--accent-primary)/40 w-full max-w-lg p-3 min-[440px]:p-4 flex flex-col gap-2 min-[440px]:flex-row min-[440px]:items-center min-[440px]:justify-between min-[440px]:gap-3">
            <div className="min-w-0 flex-1 flex flex-col gap-1">
              <p className="text-[10px] font-bold leading-tight truncate text-(--accent-primary)">
                Siap dimulai
                {subtestSummary ? (
                  <span className="text-(--text-muted)"> · {subtestSummary}</span>
                ) : null}
              </p>
              <p className="text-sm font-bold leading-snug text-(--text-primary) wrap-break-word line-clamp-2">
                {node.label}
              </p>
              <p className="text-[11px] text-(--text-muted) leading-tight truncate">
                {node.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRowClick}
              className="clay-accent min-h-11 w-full min-[440px]:w-auto px-5 rounded-2xl text-xs font-bold text-white shrink-0 inline-flex items-center justify-center"
            >
              Mulai
            </button>
          </div>
        ) : isMilestone ? (
          <div className="rounded-2xl px-3 py-2 max-w-lg border border-(--fb-doubt-border) bg-(--fb-doubt-bg) text-(--fb-doubt-text)">
            <p className="text-xs font-bold leading-snug wrap-break-word">{node.label}</p>
            <p className="text-[10px] leading-snug opacity-90 mt-0.5 wrap-break-word">
              {node.milestoneDateLabel} · {node.milestoneNote}
            </p>
          </div>
        ) : isInteractive ? (
          <button
            type="button"
            onClick={handleRowClick}
            className="w-full min-h-11 py-1 text-left flex flex-col justify-center gap-0.5 transition-opacity active:opacity-75"
          >
            <span
              className={`text-sm font-semibold leading-snug wrap-break-word line-clamp-2 ${
                isDone ? 'text-(--text-muted)' : 'text-(--text-primary)'
              }`}
            >
              {node.label}
            </span>
            <span className="text-[11px] text-(--text-muted) leading-tight wrap-break-word">
              {node.subtitle}
              {node.subtestCodes && node.subtestCodes.length > 0 && node.kind === 'step'
                ? ` · ${node.subtestCodes.length >= 7 ? 'Semua' : node.subtestCodes.join('/')}`
                : ''}
            </span>
          </button>
        ) : (
          <div className="py-1 flex flex-col justify-center gap-0.5">
            <span
              className={`text-sm font-bold leading-snug wrap-break-word ${
                isUnlockedTrophy ? 'text-(--fb-doubt-text)' : 'text-(--text-muted)'
              }`}
            >
              {node.label}
            </span>
            <span className="text-[11px] text-(--text-muted) leading-tight wrap-break-word">
              {node.subtitle}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

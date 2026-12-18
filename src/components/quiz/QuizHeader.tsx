import { useState } from 'react';
import { ArrowLeft, Clock, LayoutGrid, Palette, PenTool } from 'lucide-react';
import type {
  Question,
  QuizSessionRecord,
  SubtestCode,
  UserAnswer,
} from '../../types/snbt';
import {
  evaluateQuestionAnswer,
  isAnswerComplete,
} from '../../utils/quiz-evaluator';
import { formatTimer } from '../../utils/session-stats';
import { AppearanceModal } from '../clay/AppearanceModal';

interface QuizHeaderProps {
  mode: QuizSessionRecord['mode'];
  subtestCode: SubtestCode;
  subtestName: string;
  currentIndex: number;
  items: { question: Question }[];
  answers: Record<string, UserAnswer>;
  checked: Record<string, boolean>;
  doubtful?: Record<string, boolean>;
  sectionStepLabel?: string;
  remainingSeconds?: number;
  elapsedSeconds?: number;
  isUntimed?: boolean;
  isAtomic?: boolean;
  hasScratch?: boolean;
  onSelectIndex: (idx: number) => void;
  onOpenScratchpad?: () => void;
  onOpenDrawer?: () => void;
  onBack: () => void;
}

export function QuizHeader({
  mode,
  subtestCode,
  subtestName,
  currentIndex,
  items,
  answers,
  checked,
  doubtful,
  sectionStepLabel,
  remainingSeconds,
  elapsedSeconds,
  isUntimed = false,
  isAtomic = false,
  hasScratch = false,
  onSelectIndex,
  onOpenScratchpad,
  onOpenDrawer,
  onBack,
}: QuizHeaderProps) {
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const isSimulation = mode === 'simulation';
  const safeRemaining = remainingSeconds ?? 0;
  const simulationTimerTone =
    safeRemaining < 60
      ? 'clay-feedback-wrong'
      : safeRemaining < 180
        ? 'clay-feedback-doubt'
        : 'clay-inset text-[#1D2042]';
  const subtitleLabel = isSimulation
    ? `${subtestCode} · ${sectionStepLabel ? `${sectionStepLabel} · ` : ''}${currentIndex + 1}/${items.length}`
    : `${subtestCode} · ${isAtomic ? 'Misi Atomic' : mode === 'error_bank' ? 'Ulasan' : 'Latihan'} · ${currentIndex + 1}/${items.length}`;

  return (
    <header className="clay-card px-3.5 py-3.5 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            aria-label={isSimulation ? 'Keluar simulasi' : 'Kembali ke Dashboard'}
            className="clay-btn w-9 h-9 rounded-full flex items-center justify-center text-[#1D2042] shrink-0"
          >
            <ArrowLeft size={17} strokeWidth={1.85} />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-sm font-semibold text-[#1D2042] truncate">
              {subtestName}
            </h1>
            <p className="text-[11px] font-medium text-[#7B84A6] tabular-nums truncate">
              {subtitleLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isSimulation ? (
            <span
              className={`px-2 py-1.5 rounded-xl inline-flex items-center gap-1 text-xs font-semibold tabular-nums shrink-0 ${simulationTimerTone}`}
              aria-label="Sisa waktu subtes"
            >
              <Clock size={13} strokeWidth={1.75} />
              {formatTimer(safeRemaining)}
            </span>
          ) : isUntimed ? (
            <span
              className="clay-inset px-2.5 py-1.5 rounded-xl inline-flex items-center text-[11px] font-semibold text-[#5D6BFF] shrink-0"
              aria-label="Mode santai tanpa batas waktu"
            >
              Tanpa Timer
            </span>
          ) : (
            <span
              className="clay-inset px-2 py-1.5 rounded-xl inline-flex items-center gap-1 text-xs font-semibold text-[#1D2042] tabular-nums shrink-0"
              aria-label="Waktu pengerjaan berjalan"
            >
              <Clock size={13} strokeWidth={1.75} className="text-[#5D6BFF]" />
              {formatTimer(elapsedSeconds ?? 0)}
            </span>
          )}
          {onOpenScratchpad && (
            <button
              type="button"
              onClick={onOpenScratchpad}
              aria-label="Buka Kertas Buram"
              className="relative clay-btn w-9 h-9 rounded-full flex items-center justify-center text-[#1D2042] shrink-0"
            >
              <PenTool size={15} strokeWidth={1.9} />
              {hasScratch && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#5D6BFF]"
                />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setAppearanceOpen(true)}
            aria-label="Pengaturan tampilan baca"
            className="clay-btn w-9 h-9 rounded-full flex items-center justify-center text-[#1D2042] shrink-0"
          >
            <Palette size={15} strokeWidth={1.9} />
          </button>
          {onOpenDrawer && (
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label="Daftar nomor soal"
              className="clay-btn w-9 h-9 rounded-full flex items-center justify-center text-[#1D2042] shrink-0"
            >
              <LayoutGrid size={15} strokeWidth={1.9} />
            </button>
          )}
        </div>
      </div>

      <nav
        aria-label="Navigasi nomor soal"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-4 px-3 -my-4 -mx-3"
      >
        {items.map((item, idx) => {
          const isActive = idx === currentIndex;
          const qId = item.question.id;
          const isDoubt = Boolean(doubtful?.[qId]);
          const isDone = isAnswerComplete(item.question, answers[qId] ?? null);
          let pillClass = 'clay-pill text-[#1D2042]';

          if (isActive) {
            pillClass = 'clay-pill-accent text-white';
          } else if (isSimulation) {
            if (isDoubt) {
              pillClass = 'clay-feedback-doubt';
            } else if (isDone) {
              pillClass = 'clay-option-selected text-[#1D2042]';
            }
          } else if (checked[qId]) {
            const isRight = evaluateQuestionAnswer(
              item.question,
              answers[qId] ?? null,
            );
            pillClass = isRight ? 'clay-feedback-correct' : 'clay-feedback-wrong';
          } else if (isDoubt) {
            pillClass = 'clay-feedback-doubt';
          } else if (isDone) {
            pillClass = 'clay-option-selected text-[#1D2042]';
          }

          return (
            <button
              key={qId}
              type="button"
              aria-current={isActive ? 'step' : undefined}
              onClick={() => onSelectIndex(idx)}
              className={`relative w-10 h-10 rounded-xl text-sm font-semibold tabular-nums shrink-0 ${pillClass}`}
            >
              {idx + 1}
              {isActive && isDoubt && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FBBF24] ring-1 ring-white/90"
                />
              )}
            </button>
          );
        })}
      </nav>
      {appearanceOpen && (
        <AppearanceModal onClose={() => setAppearanceOpen(false)} />
      )}
    </header>
  );
}

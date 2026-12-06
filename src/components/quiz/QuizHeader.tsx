import { useState } from 'react';
import { ArrowLeft, Clock, LayoutGrid, Palette } from 'lucide-react';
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
  onSelectIndex: (idx: number) => void;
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
  onSelectIndex,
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
    ? `${sectionStepLabel ? `${sectionStepLabel} · ` : ''}Soal ${currentIndex + 1}/${items.length}`
    : `${mode === 'error_bank' ? 'Drill' : 'Latihan'} · Soal ${currentIndex + 1}/${items.length}`;

  return (
    <header className="clay-card p-4 flex flex-col gap-3">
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
          <span className="clay-inset px-2 py-1 text-[11px] font-semibold text-[#5D6BFF] shrink-0">
            {subtestCode}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-sm font-semibold text-[#1D2042] truncate">
              {subtestName}
            </h1>
            <p className="text-[11px] font-medium text-[#7B84A6] tabular-nums truncate">
              {subtitleLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isSimulation ? (
            <>
              <span
                className={`px-2 py-1.5 rounded-xl inline-flex items-center gap-1 text-xs font-semibold tabular-nums shrink-0 ${simulationTimerTone}`}
                aria-label="Sisa waktu subtes"
              >
                <Clock size={13} strokeWidth={1.75} />
                {formatTimer(safeRemaining)}
              </span>
              <button
                type="button"
                onClick={() => setAppearanceOpen(true)}
                aria-label="Pengaturan tampilan baca"
                className="clay-btn w-9 h-9 rounded-full flex items-center justify-center text-[#1D2042] shrink-0"
              >
                <Palette size={16} strokeWidth={1.85} />
              </button>
              {onOpenDrawer && (
                <button
                  type="button"
                  onClick={onOpenDrawer}
                  aria-label="Daftar nomor soal"
                  className="clay-btn w-9 h-9 rounded-full flex items-center justify-center text-[#1D2042] shrink-0"
                >
                  <LayoutGrid size={16} strokeWidth={1.85} />
                </button>
              )}
            </>
          ) : (
            <>
              <span
                className="clay-inset px-2 py-1.5 rounded-xl inline-flex items-center gap-1 text-xs font-semibold text-[#1D2042] tabular-nums shrink-0"
                aria-label="Waktu pengerjaan berjalan"
              >
                <Clock size={13} strokeWidth={1.75} className="text-[#5D6BFF]" />
                {formatTimer(elapsedSeconds ?? 0)}
              </span>
              <button
                type="button"
                onClick={() => setAppearanceOpen(true)}
                aria-label="Pengaturan tampilan baca"
                className="clay-btn w-9 h-9 rounded-full flex items-center justify-center text-[#1D2042] shrink-0"
              >
                <Palette size={16} strokeWidth={1.85} />
              </button>
            </>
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
          let pillClass = 'clay-pill text-[#1D2042]';

          if (isActive) {
            pillClass = 'clay-pill-accent text-white';
          } else if (isSimulation) {
            if (doubtful?.[qId]) {
              pillClass = 'clay-feedback-doubt';
            } else if (isAnswerComplete(item.question, answers[qId] ?? null)) {
              pillClass = 'clay-option-selected text-[#1D2042]';
            }
          } else if (checked[qId]) {
            const isRight = evaluateQuestionAnswer(
              item.question,
              answers[qId] ?? null,
            );
            pillClass = isRight ? 'clay-feedback-correct' : 'clay-feedback-wrong';
          }

          return (
            <button
              key={qId}
              type="button"
              aria-current={isActive ? 'step' : undefined}
              onClick={() => onSelectIndex(idx)}
              className={`w-10 h-10 rounded-xl text-sm font-semibold tabular-nums shrink-0 ${pillClass}`}
            >
              {idx + 1}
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

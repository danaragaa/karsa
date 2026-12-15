import { AlertTriangle, Clock } from 'lucide-react';
import type { Question, SubtestCode, UserAnswer } from '../../../types/snbt';
import { evaluateQuestionAnswer, isAnswerComplete } from '../../../utils/quiz-evaluator';
import { formatTimer } from '../../../utils/session-stats';
import { DesktopCbtParticipantCard } from './DesktopCbtParticipantCard';

interface DesktopCbtSidebarProps {
  isSimulation: boolean;
  participantName: string;
  participantNumber: string;
  subtestCode: SubtestCode;
  subtestName: string;
  sectionStepLabel: string;
  remainingSeconds: number;
  elapsedSeconds: number;
  items: { question: Question }[];
  currentIndex: number;
  answers: Record<string, UserAnswer>;
  checked: Record<string, boolean>;
  doubtful: Record<string, boolean>;
  onSelectIndex: (idx: number) => void;
  onUpdateProfile: (name: string, number: string) => void;
}

export function DesktopCbtSidebar({
  isSimulation,
  participantName,
  participantNumber,
  subtestCode,
  subtestName,
  sectionStepLabel,
  remainingSeconds,
  elapsedSeconds,
  items,
  currentIndex,
  answers,
  checked,
  doubtful,
  onSelectIndex,
  onUpdateProfile,
}: DesktopCbtSidebarProps) {
  const isCriticalTime = isSimulation && remainingSeconds < 60;
  const isLowTime = isSimulation && remainingSeconds < 120;
  const timerBoxClass = isCriticalTime
    ? 'clay-feedback-wrong'
    : isLowTime
      ? 'clay-feedback-doubt'
      : 'clay-inset text-[#1D2042]';

  const answeredCount = items.filter((item) =>
    isAnswerComplete(item.question, answers[item.question.id] ?? null),
  ).length;
  const doubtfulCount = items.filter((item) => Boolean(doubtful[item.question.id])).length;

  return (
    <aside
      aria-label="Sidebar informasi dan navigasi CBT"
      className="lg:w-[28%] lg:min-w-72 shrink-0 flex flex-col gap-3 min-h-0"
    >
      <DesktopCbtParticipantCard
        participantName={participantName}
        participantNumber={participantNumber}
        subtestCode={subtestCode}
        subtestName={subtestName}
        sectionStepLabel={sectionStepLabel}
        onUpdateProfile={onUpdateProfile}
      />

      <section aria-label="Pengatur waktu ujian" className="clay-card rounded-3xl p-4 shrink-0">
        <div className={`rounded-2xl px-3.5 py-3 flex flex-col gap-1.5 ${timerBoxClass}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
              {isLowTime ? (
                <AlertTriangle size={14} strokeWidth={2.2} />
              ) : (
                <Clock size={14} strokeWidth={2} className="text-[#5D6BFF]" />
              )}
              {isSimulation ? 'Sisa Waktu' : 'Waktu Berjalan'}
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wide opacity-80">
              {subtestCode}
            </span>
          </div>
          <p className="text-3xl font-bold tabular-nums tracking-tight leading-none">
            {formatTimer(isSimulation ? remainingSeconds : elapsedSeconds)}
          </p>
          {isLowTime && (
            <p className="text-[11px] font-semibold">
              {isCriticalTime
                ? 'Peringatan: waktu kurang dari 1 menit'
                : 'Peringatan: sisa waktu kurang dari 2 menit'}
            </p>
          )}
        </div>
      </section>

      <section
        aria-label="Peta nomor soal"
        className="clay-card rounded-3xl p-4 flex-1 min-h-0 flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2 shrink-0">
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#1D2042]">
            Daftar Soal
          </h2>
          <span className="text-[11px] font-semibold text-(--text-muted) tabular-nums">
            {answeredCount}/{items.length} dijawab{doubtfulCount > 0 ? ` · ${doubtfulCount} ragu` : ''}
          </span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-1.5 -m-1.5">
          <div className="grid grid-cols-5 gap-2 p-0.5">
            {items.map((item, idx) => {
              const qId = item.question.id;
              const isActive = idx === currentIndex;
              const isDoubt = Boolean(doubtful[qId]);
              const isDone = isAnswerComplete(item.question, answers[qId] ?? null);

              let tileClass =
                'bg-(--bg-reading) border border-(--border-reading) text-[#1D2042]';

              if (!isSimulation && checked[qId]) {
                const isRight = evaluateQuestionAnswer(item.question, answers[qId] ?? null);
                tileClass = isRight ? 'clay-feedback-correct' : 'clay-feedback-wrong';
              } else if (isDoubt) {
                tileClass = 'clay-feedback-doubt';
              } else if (isDone) {
                tileClass = 'clay-feedback-correct';
              }

              const activeRing = isActive
                ? 'ring-2 ring-(--accent-primary) ring-offset-2 ring-offset-(--bg-canvas) font-bold'
                : '';

              return (
                <button
                  key={qId}
                  type="button"
                  aria-label={`Soal nomor ${idx + 1}${isDoubt ? ', ragu-ragu' : isDone ? ', sudah dijawab' : ', belum dijawab'}`}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => onSelectIndex(idx)}
                  className={`min-h-11 w-full rounded-xl text-sm font-semibold tabular-nums flex items-center justify-center ${tileClass} ${activeRing}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-2 border-t border-(--border-reading) text-[11px] text-(--text-muted) shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-(--fb-correct-bg) border border-(--fb-correct-border)" />
            Dijawab
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-(--fb-doubt-bg) border border-(--fb-doubt-border)" />
            Ragu-ragu
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-(--bg-reading) border border-(--border-reading)" />
            Belum dijawab
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-(--bg-reading) border-2 border-(--accent-primary)" />
            Nomor aktif
          </span>
        </div>
      </section>
    </aside>
  );
}

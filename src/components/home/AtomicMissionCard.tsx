import { useEffect, useState } from 'react';
import { Check, Copy, Flame, Pencil, Sparkles } from 'lucide-react';
import {
  buildAtomicLogLine,
  getFourteenDayStrip,
  getLocalDateString,
  getRecoveryStatus,
  type AtomicHabitsState,
} from '../../utils/atomic-habits-store';
import { copyTextWithFallback } from '../../utils/gemini-helpers';
import { SyncStatusPill } from '../layout/SyncStatusPill';

interface AtomicMissionCardProps {
  state: AtomicHabitsState;
  hasQuestions: boolean;
  onEditSetup: () => void;
  onStartAtomic: () => void;
  onPrepareQuestions: () => void;
  onCopiedLog?: (message: string) => void;
}

const CONTEXT_COPY = {
  missed_yesterday: {
    prefix: 'Jangan Bolong 2 Hari · ',
    text: 'Kemarin terlewat—tidak apa-apa. Hari ini cukup 2 menit untuk menjaga rantai.',
    boxClass: 'clay-feedback-doubt rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed font-medium',
  },
  done_today: {
    prefix: '',
    text: 'Kamu sudah menang hari ini! Berkesempatan lanjut atau istirahat santai.',
    boxClass: 'clay-feedback-correct rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed font-medium',
  },
  ready: {
    prefix: '',
    text: 'Berkesempatan naik 1% hari ini. Mulai dari 2 menit saja.',
    boxClass: 'reading-surface rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed text-[#7B84A6]',
  },
} as const;

export function AtomicMissionCard({
  state,
  hasQuestions,
  onEditSetup,
  onStartAtomic,
  onPrepareQuestions,
  onCopiedLog,
}: AtomicMissionCardProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(id);
  }, [copied]);

  const todayStr = getLocalDateString();
  const strip = getFourteenDayStrip(todayStr, state);
  const recovery = getRecoveryStatus(todayStr, state);
  const message = CONTEXT_COPY[recovery];

  const handleCopyLog = async () => {
    const ok = await copyTextWithFallback(buildAtomicLogLine(state));
    if (ok) {
      setCopied(true);
      onCopiedLog?.('Log harian Atomic tersalin!');
    }
  };

  return (
    <section
      className="clay-card rounded-3xl p-4 sm:p-5 flex flex-col gap-3.5 lg:grid lg:grid-cols-12 lg:items-center lg:gap-6"
      aria-label="Mode Atomic harian"
    >
      <div className="flex flex-col gap-2.5 lg:col-span-7 min-w-0">
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wide text-[#5D6BFF]">
                Mode Atomic
              </span>
              <SyncStatusPill compact />
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                  recovery === 'done_today'
                    ? 'clay-feedback-correct'
                    : 'clay-inset text-[#1D2042]'
                }`}
              >
                Suara dukungan: {state.totalVotes} hari
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-semibold text-[#1D2042] leading-snug wrap-break-word">
              {state.identityText}
            </h1>
          </div>

          <button
            type="button"
            onClick={onEditSetup}
            aria-label="Ubah identitas dan kebiasaan Atomic"
            className="clay-btn min-h-11 min-w-11 rounded-2xl flex items-center justify-center text-[#1D2042] shrink-0"
          >
            <Pencil size={15} strokeWidth={2} />
          </button>
        </div>

        <p className="reading-surface rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed text-[#1D2042] wrap-break-word">
          “{state.habitStackCue}, aku akan {state.habitStackAction}.”
        </p>

        <div className="flex flex-col gap-1.5 pt-0.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#7B84A6]">
            <span>14 Hari Terakhir</span>
            <span>{recovery === 'done_today' ? 'Hadir hari ini' : 'Target hari ini'}</span>
          </div>
          <div
            className="w-full flex items-center justify-between gap-1"
            role="list"
            aria-label="Strip kehadiran 14 hari terakhir"
          >
            {strip.map((cell) => {
              const label =
                cell.status === 'done'
                  ? `${cell.date}: Hadir`
                  : cell.status === 'today'
                    ? `${cell.date}: Hari ini`
                    : `${cell.date}: Terlewat`;
              const dotClass =
                cell.status === 'done'
                  ? `bg-(--fb-correct-border) ${cell.isToday ? 'ring-2 ring-(--fb-correct-border)/40 ring-offset-1' : ''}`
                  : cell.status === 'today'
                    ? 'border-2 border-(--accent-primary) bg-(--bg-reading)'
                    : 'bg-(--text-muted)/25';
              return (
                <span
                  key={cell.date}
                  role="listitem"
                  title={label}
                  aria-label={label}
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full shrink-0 ${dotClass}`}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 lg:col-span-5">
        <p className={`${message.boxClass} wrap-break-word`}>
          {message.prefix && <strong className="font-bold">{message.prefix}</strong>}
          {message.text}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={hasQuestions ? onStartAtomic : onPrepareQuestions}
            className="clay-accent min-h-11 flex-1 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white flex items-center justify-center gap-2"
          >
            {hasQuestions ? <Flame size={16} strokeWidth={2} /> : <Sparkles size={16} strokeWidth={2} />}
            <span className="truncate">
              {hasQuestions ? 'Mulai Misi 2 Menit (3 Soal)' : 'Siapkan Paket Soal Pertama'}
            </span>
          </button>

          {recovery === 'done_today' && (
            <button
              type="button"
              onClick={() => void handleCopyLog()}
              aria-label="Salin ringkasan log harian"
              className="clay-btn min-h-11 min-w-11 px-3 py-2.5 text-xs font-semibold text-[#1D2042] inline-flex items-center justify-center gap-1.5 shrink-0"
            >
              {copied ? (
                <>
                  <Check size={14} strokeWidth={2.2} className="text-[#16A34A]" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy size={14} strokeWidth={2} />
                  <span>Salin Log</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useRef } from 'react';
import { BookOpen } from 'lucide-react';
import type { Passage, Question, QuizSessionRecord, SubtestCode, UserAnswer } from '../../../types/snbt';
import type { FontScale } from '../../../utils/appearance';
import { clearEliminatedOption, type EliminatedOptionsMap } from '../../../utils/option-elimination';
import { MathText } from '../../math/MathText';
import { AutoResumeBanner } from '../AutoResumeBanner';
import { QuestionView } from '../QuestionView';
import { resolveDesktopSplitContent } from './cbt-split-utils';
import { DesktopCbtFooter } from './DesktopCbtFooter';
import { DesktopCbtHeader } from './DesktopCbtHeader';
import { DesktopCbtSidebar } from './DesktopCbtSidebar';
import { useDesktopCbtShortcuts } from './useDesktopCbtShortcuts';

export interface DesktopCbtShellProps {
  mode: QuizSessionRecord['mode'];
  subtestCode: SubtestCode;
  subtestName: string;
  sectionStepLabel: string;
  items: { question: Question }[];
  currentIndex: number;
  question: Question;
  passage: Passage | null;
  answer: UserAnswer | null;
  answers: Record<string, UserAnswer>;
  checked: Record<string, boolean>;
  doubtful: Record<string, boolean>;
  isCurrentChecked: boolean;
  isCorrect: boolean;
  canCheck: boolean;
  isLastSection: boolean;
  remainingSeconds: number;
  elapsedSeconds: number;
  timeSpentSeconds: number;
  eliminatedOptions: EliminatedOptionsMap;
  hasScratch: boolean;
  fontScale: FontScale;
  participantName: string;
  participantNumber: string;
  shortcutsDisabled?: boolean;
  showAutoResumeBanner?: boolean;
  onDismissAutoResume?: () => void;
  onRestartFresh?: () => void;
  onFontScaleChange: (scale: FontScale) => void;
  onUpdateProfile: (name: string, number: string) => void;
  onToggleCompactMode: () => void;
  onOpenScratchpad: () => void;
  onSelectIndex: (idx: number) => void;
  onEliminatedOptionsChange: (options: EliminatedOptionsMap) => void;
  onAnswerChange: (answer: UserAnswer | null) => void;
  onCheck: () => void;
  onToggleDoubt: () => void;
  onPrev: () => void;
  onNext: () => void;
  onExit: () => void;
}

export function DesktopCbtShell({
  mode, subtestCode, subtestName, sectionStepLabel, items, currentIndex,
  question, passage, answer, answers, checked, doubtful, isCurrentChecked,
  isCorrect, canCheck, isLastSection, remainingSeconds, elapsedSeconds,
  timeSpentSeconds, eliminatedOptions, hasScratch, fontScale,
  participantName, participantNumber, shortcutsDisabled = false, showAutoResumeBanner = false, onDismissAutoResume, onRestartFresh, onFontScaleChange, onUpdateProfile,
  onToggleCompactMode, onOpenScratchpad, onSelectIndex,
  onEliminatedOptionsChange, onAnswerChange, onCheck, onToggleDoubt,
  onPrev, onNext, onExit,
}: DesktopCbtShellProps) {
  const isSimulation = mode === 'simulation';
  const leftPaneRef = useRef<HTMLElement | null>(null);
  const rightPaneRef = useRef<HTMLDivElement | null>(null);
  const prevPassageKeyRef = useRef<string | null>(null);

  useDesktopCbtShortcuts({
    enabled: !shortcutsDisabled,
    canSelectOption: question.type === 'single_choice' && (isSimulation || !isCurrentChecked),
    onSelectOption: (key) => {
      if (question.type !== 'single_choice') return;
      if (!question.options.some((opt) => opt.key === key)) return;
      onEliminatedOptionsChange(clearEliminatedOption(eliminatedOptions, question.id, key));
      onAnswerChange({ type: 'single_choice', selectedKey: key });
    },
    onPrev: () => {
      if (currentIndex > 0) onSelectIndex(currentIndex - 1);
    },
    onNext: () => {
      if (currentIndex < items.length - 1) onSelectIndex(currentIndex + 1);
    },
    onToggleDoubt,
  });

  const split = useMemo(
    () => resolveDesktopSplitContent(question, passage, subtestCode),
    [question, passage, subtestCode],
  );

  useEffect(() => {
    rightPaneRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    const nextPassageKey = split.passage?.id ?? (split.stimulusText ? question.id : null);
    if (nextPassageKey !== prevPassageKeyRef.current) {
      prevPassageKeyRef.current = nextPassageKey;
      leftPaneRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [question.id, split.passage?.id, split.stimulusText]);

  const questionContent = (
    <QuestionView
      question={split.isSplitPane ? split.displayQuestion : question}
      passage={split.isSplitPane ? null : passage}
      answer={answer}
      isChecked={!isSimulation && isCurrentChecked}
      isCorrect={isCorrect}
      timeSpentSeconds={timeSpentSeconds}
      interactive
      eliminatedOptions={eliminatedOptions}
      onEliminatedOptionsChange={onEliminatedOptionsChange}
      onAnswerChange={onAnswerChange}
    />
  );

  return (
    <div
      data-cbt-shell="true"
      data-font-scale={fontScale}
      className="h-dvh w-full max-w-400 mx-auto px-5 py-4 flex gap-4 overflow-hidden"
    >
      <div className="flex-1 min-w-0 flex flex-col gap-3 min-h-0">
        <DesktopCbtHeader
          questionNumber={currentIndex + 1}
          totalQuestions={items.length}
          subtestCode={subtestCode}
          subtestName={subtestName}
          isSimulation={isSimulation}
          fontScale={fontScale}
          hasScratch={hasScratch}
          onFontScaleChange={onFontScaleChange}
          onOpenScratchpad={onOpenScratchpad}
          onToggleCompactMode={onToggleCompactMode}
          onExit={onExit}
        />

        {showAutoResumeBanner && onDismissAutoResume && onRestartFresh && (
          <AutoResumeBanner onRestartFresh={onRestartFresh} onDismiss={onDismissAutoResume} />
        )}

        <main className="flex-1 min-h-0 flex flex-col">
          {split.isSplitPane ? (
            <div className="flex-1 min-h-0 grid grid-cols-2 gap-4">
              <section
                ref={leftPaneRef}
                aria-label="Teks bacaan"
                className="reading-surface allow-select rounded-3xl p-5 h-full min-h-0 overflow-y-auto no-scrollbar overscroll-contain flex flex-col gap-3"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5D6BFF] shrink-0">
                  <BookOpen size={15} strokeWidth={1.9} />
                  {split.passage ? 'Teks Bacaan' : 'Stimulus Bacaan'}
                </span>
                {split.passage?.title && (
                  <h2 className="text-base font-bold leading-snug text-[#1D2042] wrap-break-word">
                    {split.passage.title}
                  </h2>
                )}
                <MathText
                  text={split.passage ? split.passage.content : (split.stimulusText ?? '')}
                  className="text-[#1D2042]"
                />
                {split.passage?.source && (
                  <p className="mt-2 text-xs text-(--text-muted) wrap-break-word">
                    Sumber: {split.passage.source}
                  </p>
                )}
              </section>

              <div
                ref={rightPaneRef}
                className="h-full min-h-0 overflow-y-auto no-scrollbar overscroll-contain flex flex-col gap-4 pr-0.5"
              >
                {questionContent}
              </div>
            </div>
          ) : (
            <div
              ref={rightPaneRef}
              className="flex-1 min-h-0 overflow-y-auto no-scrollbar overscroll-contain"
            >
              <div className="max-w-3xl mx-auto w-full flex flex-col gap-4 py-1">
                {questionContent}
              </div>
            </div>
          )}
        </main>

        <DesktopCbtFooter
          isSimulation={isSimulation}
          isFirst={currentIndex === 0}
          isLastItem={currentIndex === items.length - 1}
          isLastSection={isLastSection}
          canCheck={canCheck}
          isCurrentChecked={isCurrentChecked}
          isDoubtful={Boolean(doubtful[question.id])}
          onCheck={onCheck}
          onToggleDoubt={onToggleDoubt}
          onPrev={onPrev}
          onNext={onNext}
        />
      </div>

      <DesktopCbtSidebar
        isSimulation={isSimulation}
        participantName={participantName}
        participantNumber={participantNumber}
        subtestCode={subtestCode}
        subtestName={subtestName}
        sectionStepLabel={sectionStepLabel}
        remainingSeconds={remainingSeconds}
        elapsedSeconds={elapsedSeconds}
        items={items}
        currentIndex={currentIndex}
        answers={answers}
        checked={checked}
        doubtful={doubtful}
        onSelectIndex={onSelectIndex}
        onUpdateProfile={onUpdateProfile}
      />
    </div>
  );
}

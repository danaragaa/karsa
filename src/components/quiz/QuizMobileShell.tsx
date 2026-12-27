import type { ReactNode } from 'react';
import { Monitor } from 'lucide-react';
import type { Passage, Question, QuizSessionRecord, SubtestCode, UserAnswer } from '../../types/snbt';
import type { EliminatedOptionsMap } from '../../utils/option-elimination';
import { AutoResumeBanner } from './AutoResumeBanner';
import { QuestionView } from './QuestionView';
import { QuizActionFooter } from './QuizActionFooter';
import { QuizHeader } from './QuizHeader';

export interface QuizMobileShellProps {
  headerMode: QuizSessionRecord['mode'];
  footerMode: QuizSessionRecord['mode'];
  isSimulation: boolean;
  isUntimed?: boolean;
  isAtomic?: boolean;
  isDesktopViewport: boolean;
  showAutoResumeBanner?: boolean;
  onDismissAutoResume?: () => void;
  onRestartFresh?: () => void;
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
  onToggleDesktopCbt: () => void;
  onOpenScratchpad: () => void;
  onOpenDrawer: () => void;
  onSelectIndex: (idx: number) => void;
  onEliminatedOptionsChange: (options: EliminatedOptionsMap) => void;
  onAnswerChange: (answer: UserAnswer | null) => void;
  onCheck: () => void;
  onToggleDoubt: () => void;
  onPrev: () => void;
  onNext: () => void;
  onExit: () => void;
  children?: ReactNode;
}

export function QuizMobileShell({
  headerMode,
  footerMode,
  isSimulation,
  isUntimed = false,
  isAtomic = false,
  isDesktopViewport,
  showAutoResumeBanner = false,
  onDismissAutoResume,
  onRestartFresh,
  subtestCode,
  subtestName,
  sectionStepLabel,
  items,
  currentIndex,
  question,
  passage,
  answer,
  answers,
  checked,
  doubtful,
  isCurrentChecked,
  isCorrect,
  canCheck,
  isLastSection,
  remainingSeconds,
  elapsedSeconds,
  timeSpentSeconds,
  eliminatedOptions,
  hasScratch,
  onToggleDesktopCbt,
  onOpenScratchpad,
  onOpenDrawer,
  onSelectIndex,
  onEliminatedOptionsChange,
  onAnswerChange,
  onCheck,
  onToggleDoubt,
  onPrev,
  onNext,
  onExit,
  children,
}: QuizMobileShellProps) {
  return (
    <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex flex-col gap-4">
      {isDesktopViewport && (
        <div className="hidden lg:flex items-center justify-end">
          <button
            type="button"
            onClick={onToggleDesktopCbt}
            className="clay-btn min-h-11 px-3.5 rounded-2xl inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D2042]"
          >
            <Monitor size={14} strokeWidth={2} />
            <span>Mode CBT Desktop</span>
          </button>
        </div>
      )}
      <QuizHeader
        mode={headerMode}
        subtestCode={subtestCode}
        subtestName={subtestName}
        currentIndex={currentIndex}
        items={items}
        answers={answers}
        checked={checked}
        doubtful={doubtful}
        sectionStepLabel={sectionStepLabel}
        remainingSeconds={remainingSeconds}
        elapsedSeconds={isSimulation || isUntimed ? undefined : elapsedSeconds}
        isUntimed={isUntimed}
        isAtomic={isAtomic}
        hasScratch={hasScratch}
        onOpenScratchpad={onOpenScratchpad}
        onSelectIndex={onSelectIndex}
        onOpenDrawer={onOpenDrawer}
        onBack={onExit}
      />
      {showAutoResumeBanner && onDismissAutoResume && onRestartFresh && (
        <AutoResumeBanner onRestartFresh={onRestartFresh} onDismiss={onDismissAutoResume} />
      )}
      <QuestionView
        question={question}
        passage={passage}
        answer={answer}
        isChecked={!isSimulation && isCurrentChecked}
        isCorrect={isCorrect}
        timeSpentSeconds={timeSpentSeconds}
        interactive
        eliminatedOptions={eliminatedOptions}
        onEliminatedOptionsChange={onEliminatedOptionsChange}
        onAnswerChange={onAnswerChange}
      />
      <QuizActionFooter
        mode={footerMode}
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
      {children}
    </main>
  );
}

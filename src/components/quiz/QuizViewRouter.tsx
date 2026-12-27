import { DesktopCbtLobby } from './cbt/DesktopCbtLobby';
import { DesktopCbtShell } from './cbt/DesktopCbtShell';
import { exitFullscreenSafely } from './cbt/cbt-fullscreen';
import type { ConfirmAction } from './ConfirmSubmitModal';
import { QuizMobileShell } from './QuizMobileShell';
import { QuizOverlays } from './QuizOverlays';
import type { ScratchpadController } from '../../hooks/useScratchpad';
import type { Passage, Question, QuizSessionRecord, SubtestCode, SubtestSection, UserAnswer } from '../../types/snbt';
import type { FontScale } from '../../utils/appearance';
import type { EliminatedOptionsMap } from '../../utils/option-elimination';

interface QuizViewRouterProps {
  isLobbyOpen: boolean;
  isDesktopCbtActive: boolean;
  isDesktopViewport: boolean;
  showAutoResumeBanner?: boolean;
  onDismissAutoResume?: () => void;
  onRestartFresh?: () => void;
  isSimulation: boolean;
  isErrorDrill: boolean;
  isAtomic?: boolean;
  isUntimed?: boolean;
  effectiveMode: QuizSessionRecord['mode'];
  packageTitle: string;
  activeSections: SubtestSection[];
  activeSection: SubtestSection | null;
  sectionIndex: number;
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
  isTransitioning: boolean;
  drawerOpen: boolean;
  confirmAction: ConfirmAction | null;
  remainingSeconds: number;
  elapsedSeconds: number;
  timeSpentSeconds: number;
  unansweredCount: number;
  doubtfulCount: number;
  eliminatedOptions: EliminatedOptionsMap;
  scratchpad: ScratchpadController;
  fontScale: FontScale;
  participantName: string;
  participantNumber: string;
  onStartFromLobby: (name: string, number: string, enterFullscreen: boolean) => void;
  onFontScaleChange: (scale: FontScale) => void;
  onUpdateProfile: (name: string, number: string) => void;
  onToggleCbtDesktop: () => void;
  onSelectIndex: (idx: number) => void;
  onEliminatedOptionsChange: (options: EliminatedOptionsMap) => void;
  onAnswerChange: (answer: UserAnswer | null) => void;
  onCheck: () => void;
  onToggleDoubt: () => void;
  onPrev: () => void;
  onNext: () => void;
  onExit: () => void;
  onOpenDrawer: () => void;
  onCloseDrawer: () => void;
  onRequestAdvance: () => void;
  onCancelConfirm: () => void;
  onSaveAndExit: () => void;
  onAdvanceSimulation: () => void;
  onFinalizePractice: () => void;
  onFinishTransition: () => void;
}

export function QuizViewRouter(props: QuizViewRouterProps) {
  if (props.isLobbyOpen) {
    return (
      <DesktopCbtLobby
        packageTitle={props.packageTitle}
        sections={props.activeSections}
        participantName={props.participantName}
        participantNumber={props.participantNumber}
        onStartExam={props.onStartFromLobby}
        onUseCompactMode={() => {
          exitFullscreenSafely();
          props.onToggleCbtDesktop();
        }}
      />
    );
  }

  const shared = {
    showAutoResumeBanner: props.showAutoResumeBanner,
    onDismissAutoResume: props.onDismissAutoResume,
    onRestartFresh: props.onRestartFresh,
    subtestCode: props.subtestCode,
    subtestName: props.subtestName,
    sectionStepLabel: props.sectionStepLabel,
    items: props.items,
    currentIndex: props.currentIndex,
    question: props.question,
    passage: props.passage,
    answer: props.answer,
    answers: props.answers,
    checked: props.checked,
    doubtful: props.doubtful,
    isCurrentChecked: props.isCurrentChecked,
    isCorrect: props.isCorrect,
    canCheck: props.canCheck,
    isLastSection: props.isLastSection,
    remainingSeconds: props.remainingSeconds,
    elapsedSeconds: props.elapsedSeconds,
    timeSpentSeconds: props.timeSpentSeconds,
    eliminatedOptions: props.eliminatedOptions,
    hasScratch: props.scratchpad.hasStrokes(props.question.id),
    onOpenScratchpad: props.scratchpad.openScratchpad,
    onSelectIndex: props.onSelectIndex,
    onEliminatedOptionsChange: props.onEliminatedOptionsChange,
    onAnswerChange: props.onAnswerChange,
    onCheck: props.onCheck,
    onToggleDoubt: props.onToggleDoubt,
    onPrev: props.onPrev,
    onNext: props.onNext,
    onExit: props.onExit,
  };

  const overlays = (
    <QuizOverlays
      isSimulation={props.isSimulation}
      isTransitioning={props.isTransitioning}
      sectionIndex={props.sectionIndex}
      totalSections={props.activeSections.length}
      drawerOpen={props.drawerOpen}
      activeSection={props.activeSection}
      drawerQuestions={props.items.map((item) => item.question)}
      drawerSubtestCode={props.subtestCode}
      drawerSubtestName={props.subtestName}
      sectionStepLabel={props.sectionStepLabel}
      currentIndex={props.currentIndex}
      answers={props.answers}
      doubtful={props.doubtful}
      isLastSection={props.isLastSection}
      confirmAction={props.confirmAction}
      subtestCode={props.subtestCode}
      unansweredCount={props.unansweredCount}
      doubtfulCount={props.doubtfulCount}
      currentQuestionId={props.question.id}
      scratchpad={props.scratchpad}
      onSelectIndex={props.onSelectIndex}
      onRequestAdvance={props.onRequestAdvance}
      onCloseDrawer={props.onCloseDrawer}
      onCancelConfirm={props.onCancelConfirm}
      onSaveAndExit={props.onSaveAndExit}
      onAdvanceSimulation={props.onAdvanceSimulation}
      onFinalizePractice={props.onFinalizePractice}
      onFinishTransition={props.onFinishTransition}
    />
  );

  if (props.isDesktopCbtActive) {
    return (
      <>
        <DesktopCbtShell
          {...shared}
          mode={props.isErrorDrill ? 'error_bank' : props.effectiveMode}
          fontScale={props.fontScale}
          participantName={props.participantName}
          participantNumber={props.participantNumber}
          shortcutsDisabled={Boolean(props.confirmAction || props.scratchpad.isOpen || props.isTransitioning)}
          onFontScaleChange={props.onFontScaleChange}
          onUpdateProfile={props.onUpdateProfile}
          onToggleCompactMode={() => {
            exitFullscreenSafely();
            props.onToggleCbtDesktop();
          }}
        />
        {overlays}
      </>
    );
  }

  return (
    <QuizMobileShell
      {...shared}
      headerMode={props.isErrorDrill ? 'error_bank' : props.effectiveMode}
      footerMode={props.effectiveMode}
      isSimulation={props.isSimulation}
      isUntimed={props.isUntimed}
      isAtomic={props.isAtomic}
      isDesktopViewport={props.isDesktopViewport}
      onToggleDesktopCbt={props.onToggleCbtDesktop}
      onOpenDrawer={props.onOpenDrawer}
    >
      {overlays}
    </QuizMobileShell>
  );
}

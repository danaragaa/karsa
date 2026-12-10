import type { ScratchpadController } from '../../hooks/useScratchpad';
import type { Question, SubtestCode, SubtestSection, UserAnswer } from '../../types/snbt';
import { ConfirmSubmitModal, type ConfirmAction } from './ConfirmSubmitModal';
import { QuestionNavDrawer } from './QuestionNavDrawer';
import { ScratchpadOverlay } from './ScratchpadOverlay';
import { SectionTransitionBanner } from './SectionTransitionBanner';

interface QuizOverlaysProps {
  isSimulation: boolean;
  isTransitioning: boolean;
  sectionIndex: number;
  totalSections: number;
  drawerOpen: boolean;
  activeSection: SubtestSection | null;
  drawerQuestions: Question[];
  drawerSubtestCode: SubtestCode;
  drawerSubtestName: string;
  sectionStepLabel: string;
  currentIndex: number;
  answers: Record<string, UserAnswer>;
  doubtful: Record<string, boolean>;
  isLastSection: boolean;
  confirmAction: ConfirmAction | null;
  subtestCode: SubtestCode;
  unansweredCount: number;
  doubtfulCount: number;
  currentQuestionId: string | null;
  scratchpad: ScratchpadController;
  onSelectIndex: (idx: number) => void;
  onRequestAdvance: () => void;
  onCloseDrawer: () => void;
  onCancelConfirm: () => void;
  onSaveAndExit: () => void;
  onAdvanceSimulation: () => void;
  onFinalizePractice: () => void;
  onFinishTransition: () => void;
}

export function QuizOverlays({
  isSimulation,
  isTransitioning,
  sectionIndex,
  totalSections,
  drawerOpen,
  activeSection,
  drawerQuestions,
  drawerSubtestCode,
  drawerSubtestName,
  sectionStepLabel,
  currentIndex,
  answers,
  doubtful,
  isLastSection,
  confirmAction,
  subtestCode,
  unansweredCount,
  doubtfulCount,
  currentQuestionId,
  scratchpad,
  onSelectIndex,
  onRequestAdvance,
  onCloseDrawer,
  onCancelConfirm,
  onSaveAndExit,
  onAdvanceSimulation,
  onFinalizePractice,
  onFinishTransition,
}: QuizOverlaysProps) {
  const handleConfirm = () => {
    if (confirmAction === 'exit_exam' || confirmAction === 'exit_session') onSaveAndExit();
    else if (confirmAction === 'finish_practice') onFinalizePractice();
    else onAdvanceSimulation();
  };

  return (
    <>
      {isSimulation && isTransitioning && activeSection && !confirmAction && (
        <SectionTransitionBanner
          key={`${activeSection.code}-${sectionIndex}`}
          section={activeSection}
          sectionIndex={sectionIndex}
          totalSections={totalSections}
          onStartNow={onFinishTransition}
        />
      )}

      {drawerOpen && drawerQuestions.length > 0 && (
        <QuestionNavDrawer
          isSimulation={isSimulation}
          subtestCode={drawerSubtestCode}
          subtestName={drawerSubtestName}
          sectionStepLabel={sectionStepLabel}
          questions={drawerQuestions}
          currentIndex={currentIndex}
          answers={answers}
          doubtful={doubtful}
          isLastSection={isLastSection}
          onSelectIndex={onSelectIndex}
          onRequestAdvance={onRequestAdvance}
          onClose={onCloseDrawer}
        />
      )}

      {confirmAction && (
        <ConfirmSubmitModal
          action={confirmAction}
          subtestCode={subtestCode}
          unansweredCount={unansweredCount}
          doubtfulCount={doubtfulCount}
          onCancel={onCancelConfirm}
          onSaveAndExit={confirmAction === 'exit_exam' || confirmAction === 'exit_session' ? onSaveAndExit : undefined}
          onConfirm={handleConfirm}
        />
      )}

      {scratchpad.isOpen && currentQuestionId && (
        <ScratchpadOverlay
          questionNumber={currentIndex + 1}
          strokes={scratchpad.getStrokes(currentQuestionId)}
          onAddStroke={(stroke) => scratchpad.addStroke(currentQuestionId, stroke)}
          onUndo={() => scratchpad.undoStroke(currentQuestionId)}
          onClear={() => scratchpad.clearStrokes(currentQuestionId)}
          onClose={scratchpad.closeScratchpad}
        />
      )}
    </>
  );
}

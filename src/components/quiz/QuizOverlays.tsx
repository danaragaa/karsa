import type { SubtestCode, SubtestSection, UserAnswer } from '../../types/snbt';
import { ConfirmSubmitModal, type ConfirmAction } from './ConfirmSubmitModal';
import { QuestionNavDrawer } from './QuestionNavDrawer';

interface QuizOverlaysProps {
  isSimulation: boolean;
  drawerOpen: boolean;
  activeSection: SubtestSection | null;
  sectionStepLabel: string;
  currentIndex: number;
  answers: Record<string, UserAnswer>;
  doubtful: Record<string, boolean>;
  isLastSection: boolean;
  confirmAction: ConfirmAction | null;
  subtestCode: SubtestCode;
  unansweredCount: number;
  doubtfulCount: number;
  onSelectIndex: (idx: number) => void;
  onRequestAdvance: () => void;
  onCloseDrawer: () => void;
  onCancelConfirm: () => void;
  onSaveAndExit: () => void;
  onDiscardAndExit: () => void;
  onAdvanceSimulation: () => void;
}

export function QuizOverlays({
  isSimulation,
  drawerOpen,
  activeSection,
  sectionStepLabel,
  currentIndex,
  answers,
  doubtful,
  isLastSection,
  confirmAction,
  subtestCode,
  unansweredCount,
  doubtfulCount,
  onSelectIndex,
  onRequestAdvance,
  onCloseDrawer,
  onCancelConfirm,
  onSaveAndExit,
  onDiscardAndExit,
  onAdvanceSimulation,
}: QuizOverlaysProps) {
  return (
    <>
      {isSimulation && drawerOpen && activeSection && (
        <QuestionNavDrawer
          subtestCode={activeSection.code}
          subtestName={activeSection.name}
          sectionStepLabel={sectionStepLabel}
          questions={activeSection.questions}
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
          onSaveAndExit={confirmAction === 'exit_exam' ? onSaveAndExit : undefined}
          onConfirm={confirmAction === 'exit_exam' ? onDiscardAndExit : onAdvanceSimulation}
        />
      )}
    </>
  );
}

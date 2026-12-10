import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { ConfirmAction } from '../components/quiz/ConfirmSubmitModal';
import { QuestionView } from '../components/quiz/QuestionView';
import { QuizActionFooter } from '../components/quiz/QuizActionFooter';
import { QuizHeader } from '../components/quiz/QuizHeader';
import { QuizOverlays } from '../components/quiz/QuizOverlays';
import { QuizStatusScreen } from '../components/quiz/QuizStatusScreen';
import { saveSessionAndSyncErrorBank } from '../db/error-bank';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import { useQuizSessionLoader, type QuizHydratedState } from '../hooks/useQuizSessionLoader';
import { useQuizSessionPersistence } from '../hooks/useQuizSessionPersistence';
import { useQuizTimer } from '../hooks/useQuizTimer';
import { useScratchpad } from '../hooks/useScratchpad';
import { useScreenWakeLock } from '../hooks/useScreenWakeLock';
import { useAppBackgrounded, useSimulationDraft } from '../hooks/useSimulationDraft';
import type { Question, SubtestCode, UserAnswer } from '../types/snbt';
import type { EliminatedOptionsMap } from '../utils/option-elimination';
import { clearPracticeFlags, countFlaggedQuestions, loadPracticeFlags, savePracticeFlags, toggleFlaggedMap } from '../utils/question-flags';
import { evaluateQuestionAnswer, isAnswerComplete } from '../utils/quiz-evaluator';
import { parseQuizParams, type LoadedQuizBundle } from '../utils/quiz-loader';
import type { InitialSectionRemaining } from '../utils/quiz-timer-math';
import { buildSessionRecord } from '../utils/session-stats';
import { getSectionKey } from '../utils/strict-pu';

interface QuizItem { question: Question; subtestCode: SubtestCode; subtestName: string; }

export default function QuizPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const parsed = useMemo(() => parseQuizParams(searchParams), [searchParams]);
  const { mode: urlMode, source, subtest } = parsed;
  const [bundle, setBundle] = useState<LoadedQuizBundle | null>(null);
  const effectiveMode = bundle?.resolvedMode ?? urlMode;
  const isSimulation = effectiveMode === 'simulation';
  const isErrorDrill = source === 'error-bank' || effectiveMode === 'error_bank';
  const exitPath = isErrorDrill ? '/error-bank' : '/';
  const [sectionIndex, setSectionIndex] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, UserAnswer>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [doubtful, setDoubtful] = useState<Record<string, boolean>>({});
  const [eliminatedOptions, setEliminatedOptions] = useState<EliminatedOptionsMap>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const scratchpad = useScratchpad();
  const [hydration, setHydration] = useState<{ startedAt: string; key: string; timeSpent?: Record<string, number>; sectionRemaining: InitialSectionRemaining | null }>({ startedAt: '', key: '', sectionRemaining: null });
  const answersRef = useRef<Record<string, UserAnswer>>({});
  const isSubmittingRef = useRef(false);

  const handleHydrated = useCallback((state: QuizHydratedState) => {
    answersRef.current = state.answers;
    setAnswers(state.answers);
    setChecked(state.checked);
    setDoubtful(state.bundle.resolvedMode === 'simulation' || state.hydrationKey.startsWith('local-')
      ? state.doubtful
      : loadPracticeFlags(state.hydrationKey));
    setEliminatedOptions(state.eliminatedOptions);
    setSectionIndex(state.sectionIndex);
    setCurrentIndex(state.currentIndex);
    setIsTransitioning(state.isTransitioning);
    setHydration({ startedAt: state.startedAt, key: state.hydrationKey, timeSpent: state.initialTimeSpent, sectionRemaining: state.initialSectionRemaining });
    setBundle(state.bundle);
  }, []);

  const { loadError } = useQuizSessionLoader(parsed, handleHydrated);
  const activeSections = useMemo(() => bundle?.sections ?? [], [bundle]);
  const activeSection = activeSections[sectionIndex] ?? null;

  const items = useMemo<QuizItem[]>(() => {
    const sections = isSimulation ? (activeSection ? [activeSection] : []) : activeSections;
    return sections.flatMap((section) =>
      section.questions.map((question) => ({ question, subtestCode: section.code, subtestName: section.name })),
    );
  }, [isSimulation, activeSection, activeSections]);

  const currentItem = items[currentIndex] ?? null;
  const currentQuestionId = currentItem?.question.id ?? null;
  const isCurrentChecked = currentQuestionId ? Boolean(checked[currentQuestionId]) : false;
  const isLastSection = sectionIndex >= activeSections.length - 1;
  const isBackgrounded = useAppBackgrounded(Boolean(bundle));

  useScreenWakeLock(isSimulation && Boolean(bundle));

  useEffect(() => {
    if (!currentQuestionId) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, [currentQuestionId]);

  const finalizeSession = async () => {
    if (!bundle || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    const finalTimeSpent = flushQuestionTime();
    const record = buildSessionRecord({
      pkg: bundle.pkg,
      mode: isErrorDrill ? 'error_bank' : effectiveMode,
      subtest: subtest ?? 'ALL',
      startedAt: hydration.startedAt || new Date().toISOString(),
      questions: activeSections.flatMap((s) => s.questions),
      answers: answersRef.current,
      timeSpent: finalTimeSpent,
    });
    const sessionId = await saveSessionAndSyncErrorBank(record, bundle.questionPackageMap);
    clearQuizDraftNow();
    if (isSimulation) await completeDraftNow();
    else clearPracticeFlags(hydration.key);
    navigate(`/result/${sessionId}`, { replace: true });
  };

  const advanceOrSubmitSimulation = () => {
    setDrawerOpen(false);
    setConfirmAction(null);
    flushQuestionTime();
    if (!isLastSection) {
      setSectionIndex((prev) => prev + 1);
      setCurrentIndex(0);
      setIsTransitioning(true);
    } else {
      void finalizeSession();
    }
  };

  const activeSectionKey = isSimulation && activeSection ? getSectionKey(activeSection, sectionIndex) : '';
  const { timeSpent, remainingSeconds, getActiveDeadlineMs, flushQuestionTime } = useQuizTimer({
    activeQuestionId: currentQuestionId,
    isQuestionPaused: !isSimulation ? isCurrentChecked || isBackgrounded : isTransitioning,
    isSimulation,
    isPaused: isSimulation && isTransitioning,
    sectionKey: activeSectionKey,
    sectionDurationSeconds: activeSection?.durationSeconds ?? 0,
    hydrationKey: hydration.key,
    initialTimeSpent: hydration.timeSpent,
    initialSectionRemaining: hydration.sectionRemaining,
    onSectionExpire: advanceOrSubmitSimulation,
  });

  const { flushDraftNow, completeDraftNow } = useSimulationDraft({
    enabled: isSimulation && Boolean(bundle),
    isBackgrounded,
    isTransitioning,
    bundle,
    subtestFilter: subtest,
    sectionIndex,
    currentIndex,
    remainingSeconds: isTransitioning ? (activeSection?.durationSeconds ?? remainingSeconds) : remainingSeconds,
    getActiveDeadlineMs,
    answers,
    doubtful,
    timeSpent,
    startedAt: hydration.startedAt,
  });
  const { saveNow: saveQuizDraftNow, clearNow: clearQuizDraftNow } = useQuizSessionPersistence({
    enabled: Boolean(bundle), bundle, mode: effectiveMode, sectionIndex, currentIndex,
    sectionCode: activeSection?.code ?? null, subtestFilter: subtest,
    isTransitioning, transitionSeconds: activeSection?.durationSeconds ?? remainingSeconds,
    remainingSeconds, getActiveDeadlineMs, answers, checked, doubtful, eliminatedOptions,
    timeSpent, startedAt: hydration.startedAt,
  });

  useHardwareBackHandler(Boolean(bundle && currentItem), () => {
    if (confirmAction) setConfirmAction(null);
    else if (drawerOpen) setDrawerOpen(false);
    else setConfirmAction('exit_session');
  });

  if (loadError || !bundle || !currentItem) {
    return (
      <QuizStatusScreen
        mode={isErrorDrill ? 'error_bank' : effectiveMode} subtest={subtest} loadError={loadError}
        isReadyEmpty={Boolean(bundle && !loadError)} onExit={() => navigate(exitPath)}
      />
    );
  }

  const { question, subtestCode, subtestName } = currentItem;
  const passage = question.passageId ? (bundle.passageMap.get(question.passageId) ?? null) : null;
  const currentAnswer = answers[question.id] ?? null;
  const canCheck = isAnswerComplete(question, currentAnswer);
  const isCorrect = isCurrentChecked && evaluateQuestionAnswer(question, currentAnswer);
  const isLastItem = currentIndex === items.length - 1;
  const sectionStepLabel = isSimulation ? `Subtes ${sectionIndex + 1}/${activeSections.length}` : `${items.length} soal dalam sesi`;
  const itemIds = items.map((item) => item.question.id);
  const unansweredInSection = items.filter((item) => !isAnswerComplete(item.question, answers[item.question.id] ?? null)).length;
  const doubtfulInSection = countFlaggedQuestions(itemIds, doubtful);
  const requestAdvance = () => setConfirmAction(isSimulation ? (isLastSection ? 'finish_exam' : 'next_section') : 'finish_practice');

  const handleToggleDoubt = () => {
    setDoubtful((prev) => {
      const next = toggleFlaggedMap(prev, question.id);
      if (!isSimulation) savePracticeFlags(hydration.key, next);
      return next;
    });
  };

  const handleAnswerChange = (nextAnswer: UserAnswer | null) => {
    const next = { ...answersRef.current };
    if (nextAnswer) next[question.id] = nextAnswer;
    else delete next[question.id];
    answersRef.current = next;
    setAnswers(next);
  };

  const elapsedSeconds = Object.values(timeSpent).reduce((sum, sec) => sum + sec, 0);

  return (
    <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex flex-col gap-4">
      <QuizHeader
        mode={isErrorDrill ? 'error_bank' : effectiveMode} subtestCode={subtestCode} subtestName={subtestName}
        currentIndex={currentIndex} items={items} answers={answers} checked={checked} doubtful={doubtful}
        sectionStepLabel={sectionStepLabel} remainingSeconds={remainingSeconds}
        elapsedSeconds={isSimulation ? undefined : elapsedSeconds}
        hasScratch={scratchpad.hasStrokes(question.id)} onOpenScratchpad={scratchpad.openScratchpad}
        onSelectIndex={setCurrentIndex} onOpenDrawer={() => setDrawerOpen(true)}
        onBack={() => setConfirmAction('exit_session')}
      />
      <QuestionView
        question={question} passage={passage} answer={currentAnswer} isChecked={!isSimulation && isCurrentChecked}
        isCorrect={isCorrect} timeSpentSeconds={timeSpent[question.id] ?? 0} interactive
        eliminatedOptions={eliminatedOptions} onEliminatedOptionsChange={setEliminatedOptions}
        onAnswerChange={handleAnswerChange}
      />
      <QuizActionFooter
        mode={effectiveMode} isFirst={currentIndex === 0} isLastItem={isLastItem} isLastSection={isLastSection}
        canCheck={canCheck} isCurrentChecked={isCurrentChecked} isDoubtful={Boolean(doubtful[question.id])}
        onCheck={() => canCheck && setChecked((prev) => ({ ...prev, [question.id]: true }))}
        onToggleDoubt={handleToggleDoubt}
        onPrev={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
        onNext={() => {
          if (!isLastItem) setCurrentIndex((prev) => Math.min(items.length - 1, prev + 1));
          else if (isSimulation || doubtfulInSection > 0) requestAdvance();
          else void finalizeSession();
        }}
      />
      <QuizOverlays
        isSimulation={isSimulation} isTransitioning={isTransitioning} sectionIndex={sectionIndex}
        totalSections={activeSections.length} drawerOpen={drawerOpen} activeSection={activeSection}
        drawerQuestions={items.map((item) => item.question)} drawerSubtestCode={subtestCode} drawerSubtestName={subtestName}
        sectionStepLabel={sectionStepLabel} currentIndex={currentIndex} answers={answers} doubtful={doubtful}
        isLastSection={isLastSection} confirmAction={confirmAction} subtestCode={subtestCode}
        unansweredCount={unansweredInSection} doubtfulCount={doubtfulInSection}
        currentQuestionId={question.id} scratchpad={scratchpad}
        onSelectIndex={setCurrentIndex} onRequestAdvance={requestAdvance}
        onCloseDrawer={() => setDrawerOpen(false)} onCancelConfirm={() => setConfirmAction(null)}
        onSaveAndExit={() => {
          setConfirmAction(null);
          flushQuestionTime();
          void Promise.all([
            saveQuizDraftNow(true),
            ...(isSimulation ? [flushDraftNow({ freezeClock: true })] : []),
          ]).then(() => navigate('/', { replace: true }));
        }}
        onAdvanceSimulation={advanceOrSubmitSimulation}
        onFinalizePractice={() => { setConfirmAction(null); void finalizeSession(); }}
        onFinishTransition={() => setIsTransitioning(false)}
      />
    </main>
  );
}

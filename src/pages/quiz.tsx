import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { exitFullscreenSafely, requestFullscreenSafely } from '../components/quiz/cbt/cbt-fullscreen';
import { useDesktopCbtSettings } from '../components/quiz/cbt/useDesktopCbtSettings';
import type { ConfirmAction } from '../components/quiz/ConfirmSubmitModal';
import { QuizStatusScreen } from '../components/quiz/QuizStatusScreen';
import { QuizViewRouter } from '../components/quiz/QuizViewRouter';
import { saveSessionAndSyncErrorBank } from '../db/error-bank';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import { useQuizSessionLoader, type QuizHydratedState } from '../hooks/useQuizSessionLoader';
import { useQuizSessionPersistence } from '../hooks/useQuizSessionPersistence';
import { useQuizTimer } from '../hooks/useQuizTimer';
import { useScratchpad } from '../hooks/useScratchpad';
import { useScreenWakeLock } from '../hooks/useScreenWakeLock';
import { useAppBackgrounded, useSimulationDraft } from '../hooks/useSimulationDraft';
import type { Question, SubtestCode, UserAnswer } from '../types/snbt';
import { getLocalDateString, markAtomicCheckIn } from '../utils/atomic-habits-store';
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
  const isAtomic = Boolean(bundle?.isAtomic || parsed.atomic);
  const isUntimed = Boolean(bundle?.isUntimed || parsed.untimed);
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
  const [lobbyConfirmedKey, setLobbyConfirmedKey] = useState<string | null>(null);
  const [autoResumedDismissedKey, setAutoResumedDismissedKey] = useState<string | null>(null);
  const scratchpad = useScratchpad();
  const cbt = useDesktopCbtSettings(isSimulation);
  const [hydration, setHydration] = useState<{ startedAt: string; key: string; autoResumed?: boolean; timeSpent?: Record<string, number>; sectionRemaining: InitialSectionRemaining | null }>({ startedAt: '', key: '', sectionRemaining: null });
  const answersRef = useRef<Record<string, UserAnswer>>({});
  const isSubmittingRef = useRef(false);

  const handleHydrated = useCallback((state: QuizHydratedState) => {
    answersRef.current = state.answers;
    setAnswers(state.answers);
    setChecked(state.checked);
    setDoubtful(state.bundle.resolvedMode === 'simulation' || state.hydrationKey.startsWith('local-') ? state.doubtful : loadPracticeFlags(state.hydrationKey));
    setEliminatedOptions(state.eliminatedOptions);
    setSectionIndex(state.sectionIndex);
    setCurrentIndex(state.currentIndex);
    setIsTransitioning(state.isTransitioning);
    setHydration({ startedAt: state.startedAt, key: state.hydrationKey, autoResumed: state.autoResumed, timeSpent: state.initialTimeSpent, sectionRemaining: state.initialSectionRemaining });
    setBundle(state.bundle);
  }, []);

  const { loadError } = useQuizSessionLoader(parsed, handleHydrated);
  const activeSections = useMemo(() => bundle?.sections ?? [], [bundle]);
  const activeSection = activeSections[sectionIndex] ?? null;
  const items = useMemo<QuizItem[]>(() => {
    const sections = isSimulation ? (activeSection ? [activeSection] : []) : activeSections;
    return sections.flatMap((s) => s.questions.map((question) => ({ question, subtestCode: s.code, subtestName: s.name })));
  }, [isSimulation, activeSection, activeSections]);

  const currentItem = items[currentIndex] ?? null;
  const currentQuestionId = currentItem?.question.id ?? null;
  const isCurrentChecked = currentQuestionId ? Boolean(checked[currentQuestionId]) : false;
  const isLastSection = sectionIndex >= activeSections.length - 1;
  const isBackgrounded = useAppBackgrounded(Boolean(bundle));
  useScreenWakeLock(isSimulation && Boolean(bundle));
  useEffect(() => () => exitFullscreenSafely(), []);

  const isFreshSession = !parsed.resume && Boolean(hydration.key) && !hydration.key.startsWith('local-') && !hydration.key.startsWith('resume-');
  const hasProgressed = sectionIndex > 0 || currentIndex > 0 || Object.keys(answers).length > 0 || Object.keys(doubtful).length > 0;
  const isLobbyOpen = Boolean(bundle) && isSimulation && cbt.isDesktopCbtActive && isFreshSession && !hasProgressed && lobbyConfirmedKey !== hydration.key;

  useEffect(() => {
    if (!currentQuestionId || cbt.isDesktopCbtActive) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, [currentQuestionId, cbt.isDesktopCbtActive]);

  const finalizeSession = async () => {
    if (!bundle || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    const finalTimeSpent = flushQuestionTime();
    const record = buildSessionRecord({
      pkg: bundle.pkg, mode: isErrorDrill ? 'error_bank' : effectiveMode, subtest: subtest ?? 'ALL',
      startedAt: hydration.startedAt || new Date().toISOString(),
      questions: activeSections.flatMap((s) => s.questions), answers: answersRef.current, timeSpent: finalTimeSpent,
    });
    const sessionId = await saveSessionAndSyncErrorBank(record, bundle.questionPackageMap);
    markAtomicCheckIn(getLocalDateString());
    clearQuizDraftNow();
    if (isSimulation) await completeDraftNow(); else clearPracticeFlags(hydration.key);
    exitFullscreenSafely();
    navigate(isAtomic ? `/result/${sessionId}?atomic=1` : `/result/${sessionId}`, { replace: true });
  };

  const advanceOrSubmitSimulation = () => {
    setDrawerOpen(false);
    setConfirmAction(null);
    flushQuestionTime();
    if (!isLastSection) { setSectionIndex((p) => p + 1); setCurrentIndex(0); setIsTransitioning(true); }
    else { void finalizeSession(); }
  };

  const isClockPaused = isTransitioning || isLobbyOpen;
  const activeSectionKey = isSimulation && activeSection ? getSectionKey(activeSection, sectionIndex) : '';
  const { timeSpent, remainingSeconds, getActiveDeadlineMs, flushQuestionTime } = useQuizTimer({
    activeQuestionId: currentQuestionId, isQuestionPaused: !isSimulation ? isCurrentChecked || isBackgrounded : isClockPaused,
    isSimulation, isPaused: isSimulation && isClockPaused, sectionKey: activeSectionKey,
    sectionDurationSeconds: activeSection?.durationSeconds ?? 0, hydrationKey: hydration.key,
    initialTimeSpent: hydration.timeSpent, initialSectionRemaining: hydration.sectionRemaining, onSectionExpire: advanceOrSubmitSimulation,
  });

  const { flushDraftNow, completeDraftNow } = useSimulationDraft({
    enabled: isSimulation && Boolean(bundle) && !isLobbyOpen, isBackgrounded, isTransitioning: isClockPaused, bundle, subtestFilter: subtest,
    sectionIndex, currentIndex, remainingSeconds: isClockPaused ? (activeSection?.durationSeconds ?? remainingSeconds) : remainingSeconds,
    getActiveDeadlineMs, answers, doubtful, timeSpent, startedAt: hydration.startedAt,
  });
  const { saveNow: saveQuizDraftNow, clearNow: clearQuizDraftNow } = useQuizSessionPersistence({
    enabled: Boolean(bundle) && !isLobbyOpen && !parsed.atomic, bundle, mode: effectiveMode, sectionIndex, currentIndex,
    sectionCode: activeSection?.code ?? null, subtestFilter: subtest, isTransitioning: isClockPaused,
    transitionSeconds: activeSection?.durationSeconds ?? remainingSeconds, remainingSeconds,
    getActiveDeadlineMs, answers, checked, doubtful, eliminatedOptions, timeSpent, startedAt: hydration.startedAt,
  });

  useHardwareBackHandler(Boolean(bundle && currentItem && !isLobbyOpen), () => {
    if (confirmAction) setConfirmAction(null); else if (drawerOpen) setDrawerOpen(false); else setConfirmAction('exit_session');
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
  const unansweredCount = items.filter((item) => !isAnswerComplete(item.question, answers[item.question.id] ?? null)).length;
  const doubtfulCount = countFlaggedQuestions(itemIds, doubtful);
  const elapsedSeconds = Object.values(timeSpent).reduce((sum, sec) => sum + sec, 0);
  const requestAdvance = () => setConfirmAction(isSimulation ? (isLastSection ? 'finish_exam' : 'next_section') : 'finish_practice');

  const handleToggleDoubt = () => setDoubtful((prev) => {
    const next = toggleFlaggedMap(prev, question.id);
    if (!isSimulation) savePracticeFlags(hydration.key, next);
    return next;
  });
  const handleAnswerChange = (nextAnswer: UserAnswer | null) => {
    const next = { ...answersRef.current };
    if (nextAnswer) next[question.id] = nextAnswer; else delete next[question.id];
    answersRef.current = next;
    setAnswers(next);
  };
  const handleSaveAndExit = () => {
    setConfirmAction(null);
    flushQuestionTime();
    exitFullscreenSafely();
    void Promise.all([saveQuizDraftNow(true), ...(isSimulation ? [flushDraftNow({ freezeClock: true })] : [])]).then(() => navigate('/', { replace: true }));
  };

  const handleRestartFresh = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('resume');
    next.set('fresh', '1');
    clearQuizDraftNow();
    exitFullscreenSafely();
    navigate(`/quiz?${next.toString()}`, { replace: true });
  };
  const showAutoResumeBanner = Boolean(hydration.autoResumed && autoResumedDismissedKey !== hydration.key);

  return (
    <QuizViewRouter
      isLobbyOpen={isLobbyOpen} isDesktopCbtActive={cbt.isDesktopCbtActive} isDesktopViewport={cbt.isDesktopViewport}
      showAutoResumeBanner={showAutoResumeBanner} onDismissAutoResume={() => setAutoResumedDismissedKey(hydration.key)} onRestartFresh={handleRestartFresh}
      isSimulation={isSimulation} isErrorDrill={isErrorDrill} isAtomic={isAtomic} isUntimed={isUntimed} effectiveMode={effectiveMode} packageTitle={bundle.pkg.title}
      activeSections={activeSections} activeSection={activeSection} sectionIndex={sectionIndex}
      subtestCode={subtestCode} subtestName={subtestName} sectionStepLabel={sectionStepLabel} items={items}
      currentIndex={currentIndex} question={question} passage={passage} answer={currentAnswer} answers={answers}
      checked={checked} doubtful={doubtful} isCurrentChecked={isCurrentChecked} isCorrect={isCorrect} canCheck={canCheck}
      isLastSection={isLastSection} isTransitioning={isTransitioning} drawerOpen={drawerOpen} confirmAction={confirmAction}
      remainingSeconds={remainingSeconds} elapsedSeconds={elapsedSeconds} timeSpentSeconds={timeSpent[question.id] ?? 0}
      unansweredCount={unansweredCount} doubtfulCount={doubtfulCount} eliminatedOptions={eliminatedOptions} scratchpad={scratchpad}
      fontScale={cbt.fontScale} participantName={cbt.participantName} participantNumber={cbt.participantNumber}
      onStartFromLobby={(name, number, enterFullscreen) => {
        cbt.setParticipantProfile(name, number);
        if (enterFullscreen) requestFullscreenSafely();
        setHydration((prev) => ({ ...prev, startedAt: new Date().toISOString() }));
        setLobbyConfirmedKey(hydration.key);
      }}
      onFontScaleChange={cbt.setFontScale} onUpdateProfile={cbt.setParticipantProfile}
      onToggleCbtDesktop={cbt.toggleCbtDesktop} onSelectIndex={setCurrentIndex}
      onEliminatedOptionsChange={setEliminatedOptions} onAnswerChange={handleAnswerChange}
      onCheck={() => canCheck && setChecked((p) => ({ ...p, [question.id]: true }))}
      onToggleDoubt={handleToggleDoubt} onPrev={() => setCurrentIndex((p) => Math.max(0, p - 1))}
      onNext={() => (!isLastItem ? setCurrentIndex((p) => Math.min(items.length - 1, p + 1)) : isSimulation || doubtfulCount > 0 ? requestAdvance() : void finalizeSession())}
      onExit={() => setConfirmAction('exit_session')} onOpenDrawer={() => setDrawerOpen(true)}
      onCloseDrawer={() => setDrawerOpen(false)} onRequestAdvance={requestAdvance}
      onCancelConfirm={() => setConfirmAction(null)} onSaveAndExit={handleSaveAndExit}
      onAdvanceSimulation={advanceOrSubmitSimulation} onFinalizePractice={() => { setConfirmAction(null); void finalizeSession(); }}
      onFinishTransition={() => setIsTransitioning(false)}
    />
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ConfirmSubmitModal, type ConfirmAction } from '../components/quiz/ConfirmSubmitModal';
import { QuestionNavDrawer } from '../components/quiz/QuestionNavDrawer';
import { QuestionView } from '../components/quiz/QuestionView';
import { QuizActionFooter } from '../components/quiz/QuizActionFooter';
import { QuizHeader } from '../components/quiz/QuizHeader';
import { saveSessionAndSyncErrorBank } from '../db/error-bank';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import { useQuizTimer } from '../hooks/useQuizTimer';
import type { Question, SubtestCode, UserAnswer } from '../types/snbt';
import { evaluateQuestionAnswer, isAnswerComplete } from '../utils/quiz-evaluator';
import { loadQuizBundle, parseQuizParams, type LoadedQuizBundle } from '../utils/quiz-loader';
import { buildSessionRecord } from '../utils/session-stats';

interface QuizItem {
  question: Question;
  subtestCode: SubtestCode;
  subtestName: string;
}

export default function QuizPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const parsed = useMemo(() => parseQuizParams(searchParams), [searchParams]);
  const { mode, packageId, subtest } = parsed;
  const isSimulation = mode === 'simulation';
  const exitPath = mode === 'error_bank' ? '/error-bank' : '/';

  const [bundle, setBundle] = useState<LoadedQuizBundle | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, UserAnswer>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [doubtful, setDoubtful] = useState<Record<string, boolean>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);

  const startedAtRef = useRef<string | null>(null);
  const answersRef = useRef<Record<string, UserAnswer>>({});
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    if (!startedAtRef.current) startedAtRef.current = new Date().toISOString();
    let active = true;
    loadQuizBundle({ mode, packageId, subtest })
      .then((loaded) => {
        if (active) setBundle(loaded);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Gagal memuat database lokal');
      });
    return () => {
      active = false;
    };
  }, [mode, packageId, subtest]);

  const activeSections = useMemo(() => bundle?.sections ?? [], [bundle]);
  const activeSection = activeSections[sectionIndex] ?? null;

  const items = useMemo<QuizItem[]>(() => {
    const sections = isSimulation ? (activeSection ? [activeSection] : []) : activeSections;
    return sections.flatMap((section) =>
      section.questions.map((question) => ({
        question,
        subtestCode: section.code,
        subtestName: section.name,
      })),
    );
  }, [isSimulation, activeSection, activeSections]);

  const currentItem = items[currentIndex] ?? null;
  const currentQuestionId = currentItem?.question.id ?? null;
  const isCurrentChecked = currentQuestionId ? Boolean(checked[currentQuestionId]) : false;
  const isLastSection = sectionIndex >= activeSections.length - 1;

  const finalizeSession = async () => {
    if (!bundle || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    const finalTimeSpent = flushQuestionTime();
    const record = buildSessionRecord({
      pkg: bundle.pkg,
      mode,
      subtest: subtest ?? 'ALL',
      startedAt: startedAtRef.current ?? new Date().toISOString(),
      questions: activeSections.flatMap((s) => s.questions),
      answers: answersRef.current,
      timeSpent: finalTimeSpent,
    });
    const sessionId = await saveSessionAndSyncErrorBank(record, bundle.questionPackageMap);
    navigate(`/result/${sessionId}`, { replace: true });
  };

  const advanceOrSubmitSimulation = () => {
    setDrawerOpen(false);
    setConfirmAction(null);
    flushQuestionTime();
    if (!isLastSection) {
      setSectionIndex((prev) => prev + 1);
      setCurrentIndex(0);
    } else {
      void finalizeSession();
    }
  };

  const { timeSpent, remainingSeconds, flushQuestionTime } = useQuizTimer({
    activeQuestionId: currentQuestionId,
    isQuestionPaused: !isSimulation ? isCurrentChecked : false,
    isSimulation,
    sectionKey: isSimulation && activeSection ? `${activeSection.code}-${sectionIndex}` : '',
    sectionDurationSeconds: activeSection?.durationSeconds ?? 0,
    onSectionExpire: advanceOrSubmitSimulation,
  });

  useHardwareBackHandler(isSimulation, () => {
    if (confirmAction) setConfirmAction(null);
    else if (drawerOpen) setDrawerOpen(false);
    else setConfirmAction('exit_exam');
  });

  if (loadError || !bundle || !currentItem) {
    const isReadyEmpty = Boolean(bundle && !loadError);
    const emptyText =
      mode === 'error_bank'
        ? 'Tidak ada soal Error Bank yang perlu diulang'
        : `Belum ada soal untuk subtes ${subtest ?? 'pilihan ini'}`;
    const statusText = loadError ?? (isReadyEmpty ? emptyText : 'Memuat paket latihan');

    return (
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
        <div className="clay-card p-6 w-full flex flex-col items-center gap-4 text-center">
          <p className={`text-sm font-medium ${loadError ? 'text-[#DC2626]' : isReadyEmpty ? 'text-[#1D2042]' : 'text-[#7B84A6]'}`}>
            {statusText}
          </p>
          {(loadError || isReadyEmpty) && (
            <button
              type="button"
              onClick={() => navigate(exitPath)}
              className={isReadyEmpty ? 'clay-accent px-5 py-3 text-sm font-semibold text-white' : 'clay-btn px-5 py-3 text-sm font-semibold text-[#1D2042]'}
            >
              {mode === 'error_bank' ? 'Kembali ke Error Bank' : 'Kembali ke Dashboard'}
            </button>
          )}
        </div>
      </main>
    );
  }

  const { question, subtestCode, subtestName } = currentItem;
  const passage = question.passageId ? (bundle.passageMap.get(question.passageId) ?? null) : null;
  const currentAnswer = answers[question.id] ?? null;
  const canCheck = isAnswerComplete(question, currentAnswer);
  const isCorrect = isCurrentChecked && evaluateQuestionAnswer(question, currentAnswer);
  const isLastItem = currentIndex === items.length - 1;
  const sectionStepLabel = `Subtes ${sectionIndex + 1}/${activeSections.length}`;
  const unansweredInSection = items.filter((item) => !isAnswerComplete(item.question, answers[item.question.id] ?? null)).length;
  const doubtfulInSection = items.filter((item) => Boolean(doubtful[item.question.id])).length;
  const requestAdvance = () => setConfirmAction(isLastSection ? 'finish_exam' : 'next_section');
  const handleAnswerChange = (nextAnswer: UserAnswer) => {
    answersRef.current = { ...answersRef.current, [question.id]: nextAnswer };
    setAnswers((prev) => ({ ...prev, [question.id]: nextAnswer }));
  };

  return (
    <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex flex-col gap-4">
      <QuizHeader
        mode={mode}
        subtestCode={subtestCode}
        subtestName={subtestName}
        currentIndex={currentIndex}
        items={items}
        answers={answers}
        checked={checked}
        doubtful={doubtful}
        sectionStepLabel={sectionStepLabel}
        remainingSeconds={remainingSeconds}
        onSelectIndex={setCurrentIndex}
        onOpenDrawer={() => setDrawerOpen(true)}
        onBack={() => (isSimulation ? setConfirmAction('exit_exam') : navigate(exitPath))}
      />

      <QuestionView
        question={question}
        passage={passage}
        answer={currentAnswer}
        isChecked={!isSimulation && isCurrentChecked}
        isCorrect={isCorrect}
        timeSpentSeconds={timeSpent[question.id] ?? 0}
        onAnswerChange={handleAnswerChange}
      />

      <QuizActionFooter
        mode={mode}
        isFirst={currentIndex === 0}
        isLastItem={isLastItem}
        isLastSection={isLastSection}
        canCheck={canCheck}
        isCurrentChecked={isCurrentChecked}
        isDoubtful={Boolean(doubtful[question.id])}
        onCheck={() => canCheck && setChecked((prev) => ({ ...prev, [question.id]: true }))}
        onToggleDoubt={() => setDoubtful((prev) => ({ ...prev, [question.id]: !prev[question.id] }))}
        onPrev={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
        onNext={() => {
          if (!isLastItem) setCurrentIndex((prev) => Math.min(items.length - 1, prev + 1));
          else if (isSimulation) requestAdvance();
          else void finalizeSession();
        }}
      />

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
          onSelectIndex={setCurrentIndex}
          onRequestAdvance={requestAdvance}
          onClose={() => setDrawerOpen(false)}
        />
      )}

      {confirmAction && (
        <ConfirmSubmitModal
          action={confirmAction}
          subtestCode={subtestCode}
          unansweredCount={unansweredInSection}
          doubtfulCount={doubtfulInSection}
          onCancel={() => setConfirmAction(null)}
          onConfirm={() => (confirmAction === 'exit_exam' ? navigate('/') : advanceOrSubmitSimulation())}
        />
      )}
    </main>
  );
}

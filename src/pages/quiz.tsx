import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ConfirmSubmitModal, type ConfirmAction } from '../components/quiz/ConfirmSubmitModal';
import { QuestionNavDrawer } from '../components/quiz/QuestionNavDrawer';
import { QuestionView } from '../components/quiz/QuestionView';
import { QuizActionFooter } from '../components/quiz/QuizActionFooter';
import { QuizHeader } from '../components/quiz/QuizHeader';
import { db, initAndSeedDb } from '../db/database';
import { useQuizTimer } from '../hooks/useQuizTimer';
import type { Passage, Question, QuestionPackage, SubtestCode, UserAnswer } from '../types/snbt';
import { evaluateQuestionAnswer, isAnswerComplete } from '../utils/quiz-evaluator';
import { buildSessionRecord } from '../utils/session-stats';

interface QuizItem {
  question: Question;
  subtestCode: SubtestCode;
  subtestName: string;
}

const VALID_SUBTESTS: readonly SubtestCode[] = ['PU', 'PPU', 'PBM', 'PK', 'LBI', 'LBE', 'PM'];

export default function QuizPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedPackageId = searchParams.get('packageId');
  const mode: 'practice' | 'simulation' =
    searchParams.get('mode') === 'simulation' ? 'simulation' : 'practice';
  const rawSubtest = searchParams.get('subtest');
  const validSubtest = VALID_SUBTESTS.find((code) => code === rawSubtest) ?? null;

  const [pkg, setPkg] = useState<QuestionPackage | null>(null);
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
    initAndSeedDb()
      .then(() => db.packages.toArray())
      .then((packages) => {
        if (!active) return;
        if (packages.length === 0) {
          setLoadError('Paket soal tidak ditemukan');
          return;
        }
        const matched = requestedPackageId ? packages.find((p) => p.id === requestedPackageId) : undefined;
        setPkg(matched ?? packages[0]);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Gagal memuat database lokal');
      });
    return () => {
      active = false;
    };
  }, [requestedPackageId]);

  const activeSections = useMemo(() => {
    if (!pkg) return [];
    const filtered = validSubtest ? pkg.subtests.filter((s) => s.code === validSubtest) : pkg.subtests;
    return filtered.filter((s) => s.questions.length > 0);
  }, [pkg, validSubtest]);

  const activeSection = activeSections[sectionIndex] ?? null;
  const items = useMemo<QuizItem[]>(() => {
    const sections = mode === 'simulation' ? (activeSection ? [activeSection] : []) : activeSections;
    return sections.flatMap((section) =>
      section.questions.map((question) => ({
        question,
        subtestCode: section.code,
        subtestName: section.name,
      })),
    );
  }, [mode, activeSection, activeSections]);

  const passageMap = useMemo(() => {
    const map = new Map<string, Passage>();
    pkg?.passages.forEach((p) => map.set(p.id, p));
    return map;
  }, [pkg]);

  const currentItem = items[currentIndex] ?? null;
  const currentQuestionId = currentItem?.question.id ?? null;
  const isCurrentChecked = currentQuestionId ? Boolean(checked[currentQuestionId]) : false;
  const isLastSection = sectionIndex >= activeSections.length - 1;

  const finalizeSession = async () => {
    if (!pkg || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    const finalTimeSpent = flushQuestionTime();
    const record = buildSessionRecord({
      pkg,
      mode,
      subtest: validSubtest ?? 'ALL',
      startedAt: startedAtRef.current ?? new Date().toISOString(),
      questions: activeSections.flatMap((s) => s.questions),
      answers: answersRef.current,
      timeSpent: finalTimeSpent,
    });
    const sessionId = await db.sessions.add(record);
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
    isQuestionPaused: mode === 'practice' ? isCurrentChecked : false,
    isSimulation: mode === 'simulation',
    sectionKey: mode === 'simulation' && activeSection ? `${activeSection.code}-${sectionIndex}` : '',
    sectionDurationSeconds: activeSection?.durationSeconds ?? 0,
    onSectionExpire: advanceOrSubmitSimulation,
  });

  if (loadError || !pkg || !currentItem) {
    const isReadyEmpty = Boolean(pkg && !loadError);
    const statusText =
      loadError ?? (isReadyEmpty ? `Belum ada soal untuk subtes ${validSubtest ?? 'pilihan ini'}` : 'Memuat paket latihan');
    return (
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
        <div className="clay-card p-6 w-full flex flex-col items-center gap-4 text-center">
          <p className={`text-sm font-medium ${loadError ? 'text-[#DC2626]' : isReadyEmpty ? 'text-[#1D2042]' : 'text-[#7B84A6]'}`}>
            {statusText}
          </p>
          {(loadError || isReadyEmpty) && (
            <button
              type="button"
              onClick={() => navigate('/')}
              className={isReadyEmpty ? 'clay-accent px-5 py-3 text-sm font-semibold text-white' : 'clay-btn px-5 py-3 text-sm font-semibold text-[#1D2042]'}
            >
              Kembali ke Dashboard
            </button>
          )}
        </div>
      </main>
    );
  }

  const { question, subtestCode, subtestName } = currentItem;
  const passage = question.passageId ? (passageMap.get(question.passageId) ?? null) : null;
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
        onBack={() => (mode === 'simulation' ? setConfirmAction('exit_exam') : navigate('/'))}
      />

      <QuestionView
        question={question}
        passage={passage}
        answer={currentAnswer}
        isChecked={mode === 'practice' && isCurrentChecked}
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
          else if (mode === 'simulation') requestAdvance();
          else void finalizeSession();
        }}
      />

      {mode === 'simulation' && drawerOpen && activeSection && (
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

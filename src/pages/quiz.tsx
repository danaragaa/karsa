import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { QuestionView } from '../components/quiz/QuestionView';
import { QuizHeader } from '../components/quiz/QuizHeader';
import { db, initAndSeedDb } from '../db/database';
import type { Passage, Question, QuestionPackage, SubtestCode, UserAnswer } from '../types/snbt';
import { evaluateQuestionAnswer, isAnswerComplete } from '../utils/quiz-evaluator';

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
  const rawSubtest = searchParams.get('subtest');
  const validSubtest = VALID_SUBTESTS.find((code) => code === rawSubtest) ?? null;

  const [pkg, setPkg] = useState<QuestionPackage | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, UserAnswer>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [timeSpent, setTimeSpent] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() => db.packages.toArray())
      .then((packages) => {
        if (!active) return;
        if (packages.length === 0) {
          setLoadError('Paket soal tidak ditemukan');
          return;
        }
        const matched = requestedPackageId
          ? packages.find((p) => p.id === requestedPackageId)
          : undefined;
        setPkg(matched ?? packages[0]);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Gagal memuat database lokal');
      });
    return () => {
      active = false;
    };
  }, [requestedPackageId]);

  const items = useMemo<QuizItem[]>(() => {
    if (!pkg) return [];
    const sections = validSubtest
      ? pkg.subtests.filter((section) => section.code === validSubtest)
      : pkg.subtests;
    return sections.flatMap((section) =>
      section.questions.map((question) => ({
        question,
        subtestCode: section.code,
        subtestName: section.name,
      })),
    );
  }, [pkg, validSubtest]);

  const passageMap = useMemo(() => {
    const map = new Map<string, Passage>();
    pkg?.passages.forEach((p) => map.set(p.id, p));
    return map;
  }, [pkg]);

  const currentItem = items[currentIndex] ?? null;
  const currentQuestionId = currentItem?.question.id ?? null;
  const isCurrentChecked = currentQuestionId ? Boolean(checked[currentQuestionId]) : false;

  useEffect(() => {
    if (!currentQuestionId || isCurrentChecked) return;
    const timerId = window.setInterval(() => {
      setTimeSpent((prev) => ({ ...prev, [currentQuestionId]: (prev[currentQuestionId] ?? 0) + 1 }));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [currentQuestionId, isCurrentChecked]);

  if (loadError || !pkg || !currentItem) {
    const isReadyEmpty = Boolean(pkg && !loadError);
    const statusText =
      loadError ??
      (isReadyEmpty
        ? `Belum ada soal untuk subtes ${validSubtest ?? 'pilihan ini'}`
        : 'Memuat paket latihan');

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
              className={
                isReadyEmpty
                  ? 'clay-accent px-5 py-3 text-sm font-semibold text-white'
                  : 'clay-btn px-5 py-3 text-sm font-semibold text-[#1D2042]'
              }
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
  const isLast = currentIndex === items.length - 1;

  return (
    <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex flex-col gap-4">
      <QuizHeader
        subtestCode={subtestCode}
        subtestName={subtestName}
        currentIndex={currentIndex}
        items={items}
        answers={answers}
        checked={checked}
        onSelectIndex={setCurrentIndex}
        onBack={() => navigate('/')}
      />

      <QuestionView
        question={question}
        passage={passage}
        answer={currentAnswer}
        isChecked={isCurrentChecked}
        isCorrect={isCorrect}
        timeSpentSeconds={timeSpent[question.id] ?? 0}
        onAnswerChange={(nextAnswer) => setAnswers((prev) => ({ ...prev, [question.id]: nextAnswer }))}
      />

      {!isCurrentChecked && (
        <button
          type="button"
          disabled={!canCheck}
          onClick={() => canCheck && setChecked((prev) => ({ ...prev, [question.id]: true }))}
          className="clay-accent w-full py-3 px-5 text-[15px] font-semibold text-white disabled:opacity-45 disabled:pointer-events-none"
        >
          Cek Jawaban
        </button>
      )}

      <footer className="mt-auto pt-2 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          className="clay-btn py-3 px-4 flex items-center justify-center gap-2 text-sm font-semibold text-[#1D2042] disabled:opacity-40"
        >
          <ChevronLeft size={18} strokeWidth={1.75} />
          Sebelumnya
        </button>
        <button
          type="button"
          disabled={isLast && !isCurrentChecked}
          onClick={() =>
            isLast ? navigate('/') : setCurrentIndex((prev) => Math.min(items.length - 1, prev + 1))
          }
          className={`py-3 px-4 flex items-center justify-center gap-2 text-sm font-semibold disabled:opacity-40 ${
            isCurrentChecked ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
          }`}
        >
          {isLast && isCurrentChecked ? 'Selesai' : 'Soal Berikutnya'}
          <ChevronRight size={18} strokeWidth={1.75} />
        </button>
      </footer>
    </main>
  );
}

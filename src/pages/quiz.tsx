import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, ChevronRight, XCircle } from 'lucide-react';
import { MathText } from '../components/math/MathText';
import { ComplexTable } from '../components/quiz/ComplexTable';
import { PassageViewer } from '../components/quiz/PassageViewer';
import { QuizHeader } from '../components/quiz/QuizHeader';
import { ShortAnswer } from '../components/quiz/ShortAnswer';
import { SingleChoice } from '../components/quiz/SingleChoice';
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
          setLoadError('Paket soal tidak ditemukan di penyimpanan lokal.');
          return;
        }
        const matched = requestedPackageId
          ? packages.find((p) => p.id === requestedPackageId)
          : undefined;
        setPkg(matched ?? packages[0]);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Gagal memuat database lokal.');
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

  if (loadError) {
    return (
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
        <div className="clay-card p-6 w-full flex flex-col items-center gap-4 text-center">
          <p className="text-sm font-medium text-[#DC2626]">{loadError}</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="clay-btn px-5 py-2.5 text-sm font-semibold text-[#1D2042]"
          >
            Kembali ke Dashboard
          </button>
        </div>
      </main>
    );
  }

  if (!pkg) {
    return (
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
        <div className="clay-card p-6 w-full text-center">
          <p className="text-sm font-medium text-[#7B84A6]">Memuat paket latihan...</p>
        </div>
      </main>
    );
  }

  if (!currentItem) {
    return (
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
        <div className="clay-card p-6 w-full flex flex-col items-center gap-4 text-center">
          <p className="text-sm font-medium text-[#1D2042]">
            Belum ada soal untuk subtes {validSubtest ?? 'pilihan ini'} pada paket ini.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="clay-accent px-5 py-3 text-sm font-semibold text-white"
          >
            Kembali ke Dashboard
          </button>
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

  const handleAnswerChange = (nextAnswer: UserAnswer) =>
    setAnswers((prev) => ({ ...prev, [question.id]: nextAnswer }));

  const handleCheck = () => {
    if (canCheck) setChecked((prev) => ({ ...prev, [question.id]: true }));
  };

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

      {passage && <PassageViewer key={passage.id} passage={passage} />}

      <section className="reading-surface p-4" aria-label="Pertanyaan">
        {question.topic && <p className="mb-2 text-xs font-medium text-[#7B84A6]">{question.topic}</p>}
        {question.imageUrl && (
          <img src={question.imageUrl} alt="Ilustrasi soal" className="mb-3 max-w-full h-auto rounded-xl" />
        )}
        <MathText text={question.prompt} className="text-[#1D2042]" />
      </section>

      <section aria-label="Area jawaban">
        {question.type === 'single_choice' && (
          <SingleChoice question={question} answer={currentAnswer} isChecked={isCurrentChecked} onChange={handleAnswerChange} />
        )}
        {question.type === 'complex_table' && (
          <ComplexTable question={question} answer={currentAnswer} isChecked={isCurrentChecked} onChange={handleAnswerChange} />
        )}
        {question.type === 'short_answer' && (
          <ShortAnswer question={question} answer={currentAnswer} isChecked={isCurrentChecked} onChange={handleAnswerChange} />
        )}
      </section>

      {!isCurrentChecked ? (
        <button
          type="button"
          disabled={!canCheck}
          onClick={handleCheck}
          className="clay-accent w-full py-3.5 px-5 text-[15px] font-semibold text-white disabled:opacity-45 disabled:pointer-events-none"
        >
          Cek Jawaban
        </button>
      ) : (
        <section className="flex flex-col gap-3" aria-label="Hasil dan pembahasan">
          <div
            className={`rounded-[18px] px-4 py-3 flex items-center justify-between gap-2 ${
              isCorrect ? 'clay-feedback-correct' : 'clay-feedback-wrong'
            }`}
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold">
              {isCorrect ? <CheckCircle2 size={18} strokeWidth={2} /> : <XCircle size={18} strokeWidth={2} />}
              {isCorrect ? 'Jawaban Benar' : 'Jawaban Belum Tepat'}
            </span>
            <span className="text-xs font-medium tabular-nums">{timeSpent[question.id] ?? 0} dtk</span>
          </div>

          <div className="reading-surface p-4">
            <h2 className="mb-2 text-sm font-semibold text-[#5D6BFF]">Pembahasan</h2>
            <MathText text={question.explanation} className="text-[#1D2042]" />
          </div>
        </section>
      )}

      <footer className="mt-auto pt-1 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          className="clay-btn py-3 px-4 flex items-center justify-center gap-1.5 text-sm font-semibold text-[#1D2042] disabled:opacity-40"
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
          className={`py-3 px-4 flex items-center justify-center gap-1.5 text-sm font-semibold disabled:opacity-40 ${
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

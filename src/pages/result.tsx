import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AppTopBar } from '../components/clay/AppTopBar';
import { ResultErrorFeedback } from '../components/error-bank/ResultErrorFeedback';
import { PacingAnalysisCard } from '../components/quiz/PacingAnalysisCard';
import { QuestionView } from '../components/quiz/QuestionView';
import { ResultOverview } from '../components/quiz/ResultOverview';
import { db, initAndSeedDb } from '../db/database';
import { updateErrorBankReason } from '../db/error-bank';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import type {
  ErrorBankItem,
  MistakeReason,
  Passage,
  Question,
  QuestionPackage,
  QuizSessionRecord,
} from '../types/snbt';

type ReviewFilter = 'all' | 'wrong';

export default function ResultPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { sessionId } = useParams();

  const fromHistory =
    searchParams.get('from') === 'history' ||
    (location.state as { from?: string } | null)?.from === '/history';
  const backTarget = fromHistory ? '/history' : '/';

  useHardwareBackHandler(fromHistory, () => navigate('/history', { replace: true }));

  const numericId = Number(sessionId);
  const isValidId = Boolean(sessionId && Number.isInteger(numericId) && numericId > 0);

  const [session, setSession] = useState<QuizSessionRecord | null>(null);
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [errorBankMap, setErrorBankMap] = useState<Record<string, ErrorBankItem>>({});
  const [loading, setLoading] = useState(isValidId);
  const [errorText, setErrorText] = useState<string | null>(
    isValidId ? null : 'ID sesi tidak valid',
  );
  const [filter, setFilter] = useState<ReviewFilter>('all');

  useEffect(() => {
    if (!isValidId) return;
    let active = true;

    initAndSeedDb()
      .then(() => db.sessions.get(numericId))
      .then(async (foundSession) => {
        if (!active) return;
        if (!foundSession) {
          setErrorText('Riwayat sesi tidak ditemukan');
          setLoading(false);
          return;
        }
        const [foundPackages, ebItems] = await Promise.all([
          foundSession.mode === 'error_bank'
            ? db.packages.toArray()
            : db.packages.get(foundSession.packageId).then((p) => (p ? [p] : [])),
          db.errorBank.bulkGet(foundSession.attempts.map((a) => a.questionId)),
        ]);
        if (!active) return;
        const ebMap: Record<string, ErrorBankItem> = {};
        for (const item of ebItems) {
          if (item) ebMap[item.questionId] = item;
        }
        setSession(foundSession);
        setPackages(foundPackages);
        setErrorBankMap(ebMap);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setErrorText(err instanceof Error ? err.message : 'Gagal memuat hasil sesi');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isValidId, numericId]);

  const questionEntryMap = useMemo(() => {
    const map = new Map<string, { question: Question; passage: Passage | null }>();
    packages.forEach((p) => {
      const pkgPassages = new Map(p.passages.map((ps) => [ps.id, ps]));
      p.subtests.forEach((section) =>
        section.questions.forEach((q) => {
          const passage = q.passageId ? (pkgPassages.get(q.passageId) ?? null) : null;
          map.set(q.id, { question: q, passage });
        }),
      );
    });
    return map;
  }, [packages]);

  const handleReasonChange = (questionId: string, nextReason: MistakeReason | undefined) => {
    setErrorBankMap((prev) => {
      const existing = prev[questionId];
      if (!existing) return prev;
      const updated: ErrorBankItem = { ...existing };
      if (nextReason) updated.mistakeReason = nextReason;
      else delete updated.mistakeReason;
      return { ...prev, [questionId]: updated };
    });
    void updateErrorBankReason(questionId, nextReason);
  };

  if (loading || errorText || !session) {
    return (
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
        <div className="clay-card p-6 w-full flex flex-col items-center gap-4 text-center">
          <p className={`text-sm font-medium ${errorText ? 'text-[#DC2626]' : 'text-[#7B84A6]'}`}>
            {errorText ?? 'Memuat hasil evaluasi'}
          </p>
          {!loading && (
            <button
              type="button"
              onClick={() => navigate(backTarget)}
              className="clay-accent px-5 py-3 text-sm font-semibold text-white"
            >
              {fromHistory ? 'Kembali ke Riwayat' : 'Kembali ke Dashboard'}
            </button>
          )}
        </div>
      </main>
    );
  }

  const wrongCount = session.attempts.filter((a) => !a.isCorrect).length;
  const reviewItems = session.attempts
    .map((attempt, index) => ({ attempt, number: index + 1 }))
    .filter((entry) => filter === 'all' || !entry.attempt.isCorrect);

  return (
    <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex flex-col gap-4">
      <AppTopBar
        title="Evaluasi & Pembahasan"
        subtitle={session.packageTitle}
        backLabel={fromHistory ? 'Kembali ke Riwayat' : 'Kembali ke Dashboard'}
        onBack={() => navigate(backTarget)}
      />

      <ResultOverview session={session} />
      <PacingAnalysisCard session={session} />

      <section className="flex flex-col gap-3" aria-label="Review soal">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`py-2 px-4 rounded-2xl text-xs font-semibold tabular-nums ${
              filter === 'all' ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
            }`}
          >
            Semua ({session.attempts.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('wrong')}
            className={`py-2 px-4 rounded-2xl text-xs font-semibold tabular-nums ${
              filter === 'wrong' ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
            }`}
          >
            Salah ({wrongCount})
          </button>
        </div>

        {packages.length === 0 ? (
          <div className="clay-card p-4 text-center">
            <p className="text-sm text-[#7B84A6]">
              Paket soal asli sudah tidak tersedia untuk menampilkan pembahasan
            </p>
          </div>
        ) : reviewItems.length === 0 ? (
          <div className="clay-card p-4 text-center">
            <p className="text-sm font-medium text-[#16A34A]">
              Semua soal dijawab benar
            </p>
          </div>
        ) : (
          reviewItems.map(({ attempt, number }) => {
            const entry = questionEntryMap.get(attempt.questionId);
            if (!entry) return null;
            const { question, passage } = entry;

            return (
              <article
                key={attempt.questionId}
                className="flex flex-col gap-3 pt-2"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#7B84A6] tabular-nums">
                  <span>
                    Soal #{number} · {attempt.subtest}
                  </span>
                  <span>{attempt.timeSpentSeconds} dtk</span>
                </div>
                <QuestionView
                  question={question}
                  passage={passage}
                  answer={attempt.answer}
                  isChecked={true}
                  isCorrect={attempt.isCorrect}
                  timeSpentSeconds={attempt.timeSpentSeconds}
                  defaultPassageExpanded={false}
                />
                {errorBankMap[attempt.questionId] && (
                  <ResultErrorFeedback
                    mode={session.mode}
                    isCorrect={attempt.isCorrect}
                    wasAnswered={attempt.answer !== null}
                    item={errorBankMap[attempt.questionId]}
                    onReasonChange={(reason) => handleReasonChange(attempt.questionId, reason)}
                  />
                )}
              </article>
            );
          })
        )}
      </section>

      <button
        type="button"
        onClick={() => navigate(backTarget)}
        className="clay-accent w-full py-3 px-4 text-sm font-semibold text-white mt-2"
      >
        {fromHistory ? 'Kembali ke Riwayat' : 'Kembali ke Dashboard'}
      </button>
    </main>
  );
}

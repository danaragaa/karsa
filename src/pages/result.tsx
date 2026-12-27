import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AppTopBar } from '../components/clay/AppTopBar';
import { AtomicResultCard } from '../components/home/AtomicResultCard';
import { PacingAnalysisCard } from '../components/quiz/PacingAnalysisCard';
import { QuestionEditorSheet } from '../components/quiz/QuestionEditorSheet';
import { ResultOverview } from '../components/quiz/ResultOverview';
import { ResultReviewList, type ResultReviewFilter } from '../components/quiz/ResultReviewList';
import { db, initAndSeedDb } from '../db/database';
import { updateErrorBankReason } from '../db/error-bank';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import type { ErrorBankItem, MistakeReason, Passage, Question, QuestionPackage, QuizSessionRecord } from '../types/snbt';
import { loadAtomicHabits } from '../utils/atomic-habits-store';
import { ATOMIC_PACKAGE_ID, buildAtomicQuizUrl } from '../utils/atomic-session-launcher';
import { normalizePackageSubtests, normalizeSessionRecord } from '../utils/subtest-code';

export default function ResultPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { sessionId } = useParams();

  const fromHistory =
    searchParams.get('from') === 'history' ||
    (location.state as { from?: string } | null)?.from === '/history';
  const backTarget = fromHistory ? '/history' : '/';
  const backLabel = fromHistory ? 'Kembali ke Riwayat' : 'Kembali ke Dashboard';

  useHardwareBackHandler(fromHistory, () => navigate('/history', { replace: true }));

  const numericId = Number(sessionId);
  const isValidId = Boolean(sessionId && Number.isInteger(numericId) && numericId > 0);

  const [session, setSession] = useState<QuizSessionRecord | null>(null);
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [errorBankMap, setErrorBankMap] = useState<Record<string, ErrorBankItem>>({});
  const [loading, setLoading] = useState(isValidId);
  const [errorText, setErrorText] = useState<string | null>(isValidId ? null : 'ID sesi tidak valid');
  const [filter, setFilter] = useState<ResultReviewFilter>('all');
  const [editingEntry, setEditingEntry] = useState<{ packageId: string; question: Question; passage: Passage | null } | null>(null);
  const [atomicVotes] = useState(() => loadAtomicHabits().totalVotes);

  const reloadPackagesAndErrors = useCallback(async (foundSession: QuizSessionRecord) => {
    const [foundPackages, ebItems] = await Promise.all([
      foundSession.mode === 'error_bank' || foundSession.packageId === ATOMIC_PACKAGE_ID
        ? db.packages.toArray()
        : db.packages.get(foundSession.packageId).then((p) => (p ? [p] : [])),
      db.errorBank.bulkGet(foundSession.attempts.map((a) => a.questionId)),
    ]);
    const ebMap: Record<string, ErrorBankItem> = {};
    for (const item of ebItems) { if (item) ebMap[item.questionId] = item; }
    setPackages(foundPackages.map(normalizePackageSubtests));
    setErrorBankMap(ebMap);
  }, []);

  useEffect(() => {
    if (!isValidId) return;
    let active = true;
    initAndSeedDb()
      .then(() => db.sessions.get(numericId))
      .then(async (foundSession) => {
        if (!active) return;
        if (!foundSession) { setErrorText('Riwayat sesi tidak ditemukan'); setLoading(false); return; }
        await reloadPackagesAndErrors(foundSession);
        if (!active) return;
        setSession(normalizeSessionRecord(foundSession));
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setErrorText(err instanceof Error ? err.message : 'Gagal memuat hasil sesi');
        setLoading(false);
      });
    return () => { active = false; };
  }, [isValidId, numericId, reloadPackagesAndErrors]);

  const questionEntryMap = useMemo(() => {
    const map = new Map<string, { packageId: string; question: Question; passage: Passage | null }>();
    packages.forEach((p) => {
      const pkgPassages = new Map(p.passages.map((ps) => [ps.id, ps]));
      p.subtests.forEach((section) =>
        section.questions.forEach((q) => {
          map.set(q.id, { packageId: p.id, question: q, passage: q.passageId ? (pkgPassages.get(q.passageId) ?? null) : null });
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
      if (nextReason) updated.mistakeReason = nextReason; else delete updated.mistakeReason;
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
            <button type="button" onClick={() => navigate(backTarget)} className="clay-accent px-5 py-3 text-sm font-semibold text-white">
              {backLabel}
            </button>
          )}
        </div>
      </main>
    );
  }

  const wrongCount = session.attempts.filter((a) => !a.isCorrect).length;
  const isAtomicSession = session.packageId === ATOMIC_PACKAGE_ID || searchParams.get('atomic') === '1';
  const attemptedQuestionIds = session.attempts.map((a) => a.questionId);
  const reviewItems = session.attempts
    .map((attempt, index) => ({ attempt, number: index + 1 }))
    .filter((entry) => filter === 'all' || !entry.attempt.isCorrect);

  return (
    <main className="max-w-md lg:max-w-5xl mx-auto min-h-dvh px-4 lg:px-6 safe-top safe-bottom lg:pb-8 flex flex-col gap-4">
      <AppTopBar title="Evaluasi & Pembahasan" subtitle={session.packageTitle} backLabel={backLabel} onBack={() => navigate(backTarget)} />

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        <div className="flex flex-col gap-4 lg:col-span-5 lg:sticky lg:top-6">
          <ResultOverview session={session} />
          {isAtomicSession && (
            <AtomicResultCard
              correctCount={session.correctCount}
              totalQuestions={session.totalQuestions}
              totalVotes={atomicVotes}
              onWinToday={() => navigate('/', { replace: true })}
              onPlayMore={() => navigate(buildAtomicQuizUrl(attemptedQuestionIds))}
            />
          )}
          <PacingAnalysisCard session={session} />
          <button
            type="button"
            onClick={() => navigate(backTarget)}
            className={`${isAtomicSession && !fromHistory ? 'hidden' : 'hidden lg:flex'} clay-accent min-h-11 w-full py-3 px-4 text-sm font-semibold text-white items-center justify-center`}
          >
            {backLabel}
          </button>
        </div>

        <div className="lg:col-span-7">
          <ResultReviewList
            session={session} filter={filter} wrongCount={wrongCount} hasPackages={packages.length > 0}
            reviewItems={reviewItems} questionEntryMap={questionEntryMap} errorBankMap={errorBankMap}
            onFilterChange={setFilter} onReasonChange={handleReasonChange} onEditQuestion={setEditingEntry}
          />
        </div>
      </div>

      {(!isAtomicSession || fromHistory) && (
        <button
          type="button"
          onClick={() => navigate(backTarget)}
          className="lg:hidden clay-accent min-h-11 w-full py-3 px-4 text-sm font-semibold text-white mt-2"
        >
          {backLabel}
        </button>
      )}
      {editingEntry && (
        <QuestionEditorSheet
          key={editingEntry.question.id}
          packageId={editingEntry.packageId}
          question={editingEntry.question}
          passage={editingEntry.passage}
          onClose={() => setEditingEntry(null)}
          onSaved={() => reloadPackagesAndErrors(session)}
          onDeleted={() => reloadPackagesAndErrors(session)}
        />
      )}
    </main>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AppTopBar } from '../components/clay/AppTopBar';
import { BottomNav } from '../components/clay/BottomNav';
import {
  ErrorBankFilters,
  type ErrorBankTab,
} from '../components/error-bank/ErrorBankFilters';
import { ErrorBankHeroCard } from '../components/error-bank/ErrorBankHeroCard';
import { MistakeStatsCard } from '../components/error-bank/MistakeStatsCard';
import { ErrorBankItemCard } from '../components/quiz/ErrorBankItemCard';
import { db, initAndSeedDb } from '../db/database';
import { updateErrorBankReason } from '../db/error-bank';
import type {
  ErrorBankItem,
  MistakeReason,
  Passage,
  Question,
  QuestionPackage,
  SubtestCode,
} from '../types/snbt';
import {
  getNormalizedSrsState,
  isItemDue,
  sortErrorBankForDrill,
} from '../utils/srs-scheduler';
import { normalizeErrorBankItem, normalizePackageSubtests } from '../utils/subtest-code';

interface ResolvedErrorEntry {
  item: ErrorBankItem;
  question: Question;
  passage: Passage | null;
}

export default function ErrorBankPage() {
  const navigate = useNavigate();
  const [referenceNow] = useState(() => Date.now());
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [errorItems, setErrorItems] = useState<ErrorBankItem[]>([]);
  const [activeTab, setActiveTab] = useState<ErrorBankTab | null>(null);
  const [selectedSubtest, setSelectedSubtest] = useState<SubtestCode | 'ALL'>('ALL');
  const [selectedReason, setSelectedReason] = useState<MistakeReason | 'ALL'>('ALL');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() => Promise.all([db.packages.toArray(), db.errorBank.toArray()]))
      .then(([pkgs, errors]) => {
        if (!active) return;
        setPackages(pkgs.map(normalizePackageSubtests));
        setErrorItems(errors.map(normalizeErrorBankItem));
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Gagal memuat Ulasan Soal');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const questionEntryMap = useMemo(() => {
    const map = new Map<string, { question: Question; passage: Passage | null }>();
    packages.forEach((pkg) => {
      const pMap = new Map(pkg.passages.map((p) => [p.id, p]));
      pkg.subtests.forEach((section) =>
        section.questions.forEach((q) =>
          map.set(q.id, {
            question: q,
            passage: q.passageId ? (pMap.get(q.passageId) ?? null) : null,
          }),
        ),
      );
    });
    return map;
  }, [packages]);

  const buckets = useMemo(() => {
    const resolved: ResolvedErrorEntry[] = [];
    for (const item of errorItems) {
      const found = questionEntryMap.get(item.questionId);
      if (found) resolved.push({ item, question: found.question, passage: found.passage });
    }
    const orderByDrill = (list: ResolvedErrorEntry[]) => {
      const rank = new Map(
        sortErrorBankForDrill(list.map((e) => e.item), referenceNow).map((it, idx) => [
          it.questionId,
          idx,
        ]),
      );
      return [...list].sort(
        (a, b) => (rank.get(a.item.questionId) ?? 0) - (rank.get(b.item.questionId) ?? 0),
      );
    };
    const due = orderByDrill(resolved.filter((e) => isItemDue(e.item, referenceNow)));
    const scheduled = orderByDrill(
      resolved.filter(
        (e) => !getNormalizedSrsState(e.item, referenceNow).mastered && !isItemDue(e.item, referenceNow),
      ),
    );
    const mastered = resolved
      .filter((e) => getNormalizedSrsState(e.item, referenceNow).mastered)
      .sort((a, b) => (b.item.lastReviewedAt ?? 0) - (a.item.lastReviewedAt ?? 0));
    return { due, scheduled, mastered };
  }, [errorItems, questionEntryMap, referenceNow]);

  const effectiveTab: ErrorBankTab =
    activeTab ?? (buckets.due.length > 0 ? 'due' : buckets.scheduled.length > 0 ? 'scheduled' : 'due');
  const currentBucket = buckets[effectiveTab];

  const subtestsInBucket = useMemo(
    () => Array.from(new Set(currentBucket.map((e) => e.item.subtest))),
    [currentBucket],
  );
  const effectiveSubtest =
    selectedSubtest === 'ALL' || subtestsInBucket.includes(selectedSubtest) ? selectedSubtest : 'ALL';

  const applyFilters = (list: ResolvedErrorEntry[]) =>
    list.filter(
      (e) =>
        (effectiveSubtest === 'ALL' || e.item.subtest === effectiveSubtest) &&
        (selectedReason === 'ALL' || e.item.mistakeReason === selectedReason),
    );

  const visibleEntries = applyFilters(currentBucket);
  const drillDueEntries = applyFilters(buckets.due);
  const drillScheduledEntries = applyFilters(buckets.scheduled);
  const statsPool = useMemo(() => {
    const active = errorItems.filter((e) => !e.mastered);
    return active.length > 0 ? active : errorItems;
  }, [errorItems]);

  const handleReasonChange = (questionId: string, nextReason: MistakeReason | undefined) => {
    setErrorItems((prev) =>
      prev.map((item) => {
        if (item.questionId !== questionId) return item;
        const next: ErrorBankItem = { ...item };
        if (nextReason) next.mistakeReason = nextReason;
        else delete next.mistakeReason;
        return next;
      }),
    );
    void updateErrorBankReason(questionId, nextReason);
  };

  const startDrill = (scope: 'due' | 'scheduled') => {
    const params = new URLSearchParams({ source: 'error-bank', mode: 'practice', scope });
    if (effectiveSubtest !== 'ALL') params.set('subtest', effectiveSubtest);
    if (selectedReason !== 'ALL') params.set('reason', selectedReason);
    navigate(`/quiz?${params.toString()}`);
  };

  const handleGenerateFresh = (subtest: SubtestCode, topic?: string) => {
    const params = new URLSearchParams({ subtest });
    if (topic) params.set('focus', topic);
    navigate(`/generate?${params.toString()}`);
  };

  if (loading || loadError) {
    return (
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
        <div className="clay-card p-6 w-full text-center">
          <p className={`text-sm font-medium ${loadError ? 'text-[#DC2626]' : 'text-[#7B84A6]'}`}>
            {loadError ?? 'Memuat Ulasan Soal'}
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-dvh">
      <main className="max-w-md lg:max-w-4xl mx-auto min-h-dvh px-4 lg:px-6 safe-top safe-bottom-nav lg:pb-8 flex flex-col gap-4">
        <AppTopBar title="Ulasan Soal" subtitle="Jadwal ulang otomatis & catatan salahmu" onBack={() => navigate('/')} />

        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-4 lg:items-start">
          <ErrorBankHeroCard
            dueTotalCount={buckets.due.length}
            scheduledTotalCount={buckets.scheduled.length}
            masteredTotalCount={buckets.mastered.length}
            drillDueCount={drillDueEntries.length}
            drillScheduledCount={drillScheduledEntries.length}
            filterSuffix={effectiveSubtest !== 'ALL' ? ` ${effectiveSubtest}` : ''}
            onStartDueDrill={() => startDrill('due')}
            onStartScheduledDrill={() => startDrill('scheduled')}
          />

          <MistakeStatsCard items={statsPool} />
        </div>

        <ErrorBankFilters
          activeTab={effectiveTab}
          dueCount={buckets.due.length}
          scheduledCount={buckets.scheduled.length}
          masteredCount={buckets.mastered.length}
          selectedReason={selectedReason}
          selectedSubtest={effectiveSubtest}
          subtestsInBucket={subtestsInBucket}
          bucketTotal={currentBucket.length}
          onSelectTab={setActiveTab}
          onSelectReason={setSelectedReason}
          onSelectSubtest={setSelectedSubtest}
        />

        {visibleEntries.length === 0 ? (
          <section className="clay-card p-6 flex flex-col items-center gap-2.5 text-center">
            <span className="clay-inset w-10 h-10 rounded-xl flex items-center justify-center text-[#16A34A]">
              <CheckCircle2 size={18} strokeWidth={1.75} />
            </span>
            <h2 className="text-sm font-semibold text-[#1D2042]">
              {effectiveTab === 'due' ? 'Ulasan hari ini selesai!' : effectiveTab === 'scheduled' ? 'Belum ada jadwal berikutnya' : 'Belum ada soal yang dikuasai'}
            </h2>
            <p className="text-xs leading-relaxed text-[#7B84A6]">
              {selectedReason !== 'ALL' || effectiveSubtest !== 'ALL'
                ? 'Coba ubah filter penyebab atau subtes untuk melihat soal lainnya.'
                : 'Soal yang masih salah atau dikerjakan lebih dari 2 menit otomatis masuk ke sini untuk diulang.'}
            </p>
          </section>
        ) : (
          <section className="flex flex-col gap-3" aria-label="Daftar ulasan soal">
            {visibleEntries.map(({ item, question, passage }) => (
              <ErrorBankItemCard
                key={item.questionId}
                item={item}
                question={question}
                passage={passage}
                onReasonChange={handleReasonChange}
                onGenerateFresh={handleGenerateFresh}
              />
            ))}
          </section>
        )}
      </main>

      <BottomNav activeTab="error-bank" errorCount={buckets.due.length} />
    </div>
  );
}

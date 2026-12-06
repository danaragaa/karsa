import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AppTopBar } from '../components/clay/AppTopBar';
import { BottomNav } from '../components/clay/BottomNav';
import { ErrorBankItemCard } from '../components/quiz/ErrorBankItemCard';
import { db, initAndSeedDb } from '../db/database';
import type {
  ErrorBankItem,
  Passage,
  Question,
  QuestionPackage,
  SubtestCode,
} from '../types/snbt';

interface ActiveErrorEntry {
  item: ErrorBankItem;
  question: Question;
  passage: Passage | null;
}

export default function ErrorBankPage() {
  const navigate = useNavigate();
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [errorItems, setErrorItems] = useState<ErrorBankItem[]>([]);
  const [selectedSubtest, setSelectedSubtest] = useState<SubtestCode | 'ALL'>('ALL');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() => Promise.all([db.packages.toArray(), db.errorBank.toArray()]))
      .then(([pkgs, errors]) => {
        if (!active) return;
        setPackages(pkgs);
        setErrorItems(errors);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Gagal memuat Error Bank');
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

  const activeEntries = useMemo<ActiveErrorEntry[]>(() => {
    return errorItems
      .filter((item) => !item.mastered)
      .map((item) => {
        const found = questionEntryMap.get(item.questionId);
        return found ? { item, question: found.question, passage: found.passage } : null;
      })
      .filter((entry): entry is ActiveErrorEntry => entry !== null)
      .sort((a, b) => b.item.lastWrongAt.localeCompare(a.item.lastWrongAt));
  }, [errorItems, questionEntryMap]);

  const masteredCount = useMemo(
    () => errorItems.filter((item) => item.mastered).length,
    [errorItems],
  );

  const subtestsWithErrors = useMemo(() => {
    const set = new Set<SubtestCode>();
    activeEntries.forEach((entry) => set.add(entry.item.subtest));
    return Array.from(set);
  }, [activeEntries]);

  const effectiveFilter =
    selectedSubtest === 'ALL' || subtestsWithErrors.includes(selectedSubtest)
      ? selectedSubtest
      : 'ALL';

  const filteredEntries =
    effectiveFilter === 'ALL'
      ? activeEntries
      : activeEntries.filter((entry) => entry.item.subtest === effectiveFilter);

  const handleStartDrill = () => {
    const params = new URLSearchParams({ source: 'error-bank', mode: 'practice' });
    if (effectiveFilter !== 'ALL') params.set('subtest', effectiveFilter);
    navigate(`/quiz?${params.toString()}`);
  };

  if (loading || loadError) {
    return (
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
        <div className="clay-card p-6 w-full text-center">
          <p className={`text-sm font-medium ${loadError ? 'text-[#DC2626]' : 'text-[#7B84A6]'}`}>
            {loadError ?? 'Memuat Error Bank'}
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-dvh">
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom-nav flex flex-col gap-4">
        <AppTopBar
          title="Error Bank"
          subtitle="Latih ulang soal salah & lambat"
          onBack={() => navigate('/')}
        />

        <section className="clay-accent rounded-[24px] p-5 text-white flex flex-col gap-3.5" aria-label="Ringkasan Error Bank">
          <div className="flex items-center justify-between gap-2">
            <p className="text-2xl font-semibold tracking-tight tabular-nums">{activeEntries.length} soal aktif</p>
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium text-white tabular-nums shrink-0">
              {masteredCount} dikuasai
            </span>
          </div>
          <p className="text-xs text-white/85">Latih ulang &amp; jawab benar untuk langsung menandai soal sebagai Dikuasai</p>
          <button
            type="button"
            disabled={filteredEntries.length === 0}
            onClick={handleStartDrill}
            className="clay-btn-hero w-full py-3 px-4 text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-45 disabled:pointer-events-none"
          >
            Latih Ulang ({filteredEntries.length} Soal)
            <ArrowRight size={18} strokeWidth={1.75} />
          </button>
        </section>

        {subtestsWithErrors.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-4 px-3 -my-4 -mx-3" role="tablist" aria-label="Filter subtes Error Bank">
            <button
              type="button"
              onClick={() => setSelectedSubtest('ALL')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold shrink-0 tabular-nums ${
                effectiveFilter === 'ALL' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
              }`}
            >
              Semua ({activeEntries.length})
            </button>
            {subtestsWithErrors.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setSelectedSubtest(code)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold shrink-0 ${
                  effectiveFilter === code ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        )}

        {filteredEntries.length > 0 && (
          <button
            type="button"
            onClick={handleStartDrill}
            className="clay-accent w-full py-3 px-4 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2"
          >
            Latih Ulang ({filteredEntries.length} Soal{effectiveFilter !== 'ALL' ? ` ${effectiveFilter}` : ''})
            <ArrowRight size={16} strokeWidth={2} />
          </button>
        )}

        {filteredEntries.length === 0 ? (
          <section className="clay-card p-6 flex flex-col items-center gap-3 text-center">
            <span className="clay-inset w-10 h-10 rounded-xl flex items-center justify-center text-[#16A34A]">
              <CheckCircle2 size={18} strokeWidth={1.75} />
            </span>
            <h2 className="text-sm font-semibold text-[#1D2042]">Antrean Error Bank bersih</h2>
            <p className="text-xs leading-relaxed text-[#7B84A6]">
              Soal yang dijawab salah atau melewati 120 detik saat latihan dan simulasi akan muncul di sini
            </p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="clay-btn px-4 py-2 text-xs font-semibold text-[#1D2042]"
            >
              Kembali ke Beranda
            </button>
          </section>
        ) : (
          <section className="flex flex-col gap-3" aria-label="Daftar soal aktif">
            {filteredEntries.map(({ item, question, passage }) => (
              <ErrorBankItemCard
                key={item.questionId}
                item={item}
                question={question}
                passage={passage}
              />
            ))}
          </section>
        )}
      </main>

      <BottomNav activeTab="error-bank" errorCount={activeEntries.length} />
    </div>
  );
}

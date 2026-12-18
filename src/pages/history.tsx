import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, History, List } from 'lucide-react';
import { AppTopBar } from '../components/clay/AppTopBar';
import { AccuracyTrendCard } from '../components/history/AccuracyTrendCard';
import { HistorySessionCard } from '../components/history/HistorySessionCard';
import { SubtestMasteryCard } from '../components/history/SubtestMasteryCard';
import { db, initAndSeedDb } from '../db/database';
import type { QuizSessionRecord } from '../types/snbt';
import type { TopicProgressRecord } from '../types/study';
import {
  filterSessionsByMode,
  type HistoryModeFilter,
} from '../utils/history-analytics';
import { normalizeSessionRecord } from '../utils/subtest-code';

type HistoryViewTab = 'analytics' | 'list';

const FILTER_OPTIONS: { id: HistoryModeFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'simulation', label: 'Simulasi' },
  { id: 'practice', label: 'Latihan' },
];

export default function HistoryPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<QuizSessionRecord[]>([]);
  const [topicProgress, setTopicProgress] = useState<TopicProgressRecord[]>([]);
  const [filter, setFilter] = useState<HistoryModeFilter>('all');
  const [viewTab, setViewTab] = useState<HistoryViewTab>('analytics');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadHistory = () => {
      initAndSeedDb()
        .then(() => Promise.all([db.sessions.toArray(), db.topicProgress.toArray()]))
        .then(([list, progress]) => {
          if (!active) return;
          const sorted = list.map(normalizeSessionRecord).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
          setSessions(sorted);
          setTopicProgress(progress);
          setLoading(false);
        })
        .catch(() => {
          if (active) setLoading(false);
        });
    };
    loadHistory();
    window.addEventListener('karsa:cloud-updated', loadHistory);
    window.addEventListener('karsa:data-restored', loadHistory);
    return () => {
      active = false;
      window.removeEventListener('karsa:cloud-updated', loadHistory);
      window.removeEventListener('karsa:data-restored', loadHistory);
    };
  }, []);

  const filteredSessions = useMemo(
    () => filterSessionsByMode(sessions, filter),
    [sessions, filter],
  );

  const summary = useMemo(() => {
    const totalQuestions = filteredSessions.reduce((sum, s) => sum + s.totalQuestions, 0);
    const totalCorrect = filteredSessions.reduce((sum, s) => sum + s.correctCount, 0);
    const avgAccuracy =
      totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    return { totalSessions: filteredSessions.length, totalQuestions, avgAccuracy };
  }, [filteredSessions]);

  const handleDelete = async (id?: number) => {
    if (typeof id !== 'number') return;
    const { deleteSessionSafely } = await import('../db/sessions');
    await deleteSessionSafely(id);
    setSessions((prev) => prev.filter((item) => item.id !== id));
  };

  const openResult = (sessionId: number) => {
    navigate(`/result/${sessionId}?from=history`, { state: { from: '/history' } });
  };

  return (
    <main className="max-w-md lg:max-w-5xl mx-auto min-h-dvh px-4 lg:px-6 safe-top safe-bottom lg:pb-8 flex flex-col gap-4">
      <AppTopBar
        title="Perkembangan & Riwayat"
        subtitle="Grafik akurasi & kecepatan jawab 7 subtes"
        onBack={() => navigate('/')}
      />

      <section
        className="clay-accent rounded-[26px] p-5 text-white grid grid-cols-3 gap-2.5 text-center"
        aria-label="Ringkasan riwayat sesi"
      >
        <div className="bg-white/15 rounded-2xl p-3">
          <p className="text-[11px] text-white/80">Total Sesi</p>
          <p className="mt-1 text-lg font-bold tabular-nums">{summary.totalSessions}</p>
        </div>
        <div className="bg-white/15 rounded-2xl p-3">
          <p className="text-[11px] text-white/80">Rata-rata</p>
          <p className="mt-1 text-lg font-bold tabular-nums">{summary.avgAccuracy}%</p>
        </div>
        <div className="bg-white/15 rounded-2xl p-3">
          <p className="text-[11px] text-white/80">Total Soal</p>
          <p className="mt-1 text-lg font-bold tabular-nums">{summary.totalQuestions}</p>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Tampilan riwayat">
        <button
          type="button"
          role="tab"
          aria-selected={viewTab === 'analytics'}
          onClick={() => setViewTab('analytics')}
          className={`min-h-11 px-3 py-2 rounded-2xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
            viewTab === 'analytics' ? 'clay-pill-accent text-white' : 'clay-btn text-[#1D2042]'
          }`}
        >
          <BarChart3 size={15} strokeWidth={2} />
          Perkembangan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewTab === 'list'}
          onClick={() => setViewTab('list')}
          className={`min-h-11 px-3 py-2 rounded-2xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 tabular-nums ${
            viewTab === 'list' ? 'clay-pill-accent text-white' : 'clay-btn text-[#1D2042]'
          }`}
        >
          <List size={15} strokeWidth={2} />
          Riwayat ({filteredSessions.length})
        </button>
      </div>

      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-2 px-2 py-2.5 -my-1.5"
        role="tablist"
        aria-label="Filter mode sesi"
      >
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(opt.id)}
              className={`px-4 py-2 text-xs font-semibold shrink-0 ${
                active ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="clay-card p-6 text-center">
          <p className="text-sm text-[#7B84A6]">Memuat riwayat belajar…</p>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="clay-card p-6 flex flex-col items-center gap-3 text-center">
          <span className="clay-inset w-11 h-11 rounded-2xl flex items-center justify-center text-[#7B84A6]">
            <History size={20} />
          </span>
          <p className="text-sm font-medium text-[#1D2042]">Belum ada latihan yang selesai</p>
          <p className="text-xs text-[#7B84A6]">
            Selesaikan sesi latihan atau Try Out dulu untuk melihat grafik perkembangan dan kecepatan jawabmu.
          </p>
        </div>
      ) : viewTab === 'analytics' ? (
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
          <div className="lg:col-span-6">
            <AccuracyTrendCard
              sessions={sessions}
              modeFilter={filter}
              onOpenSession={openResult}
            />
          </div>
          <div className="lg:col-span-6">
            <SubtestMasteryCard
              sessions={filteredSessions}
              topicProgress={topicProgress}
              onOpenMateri={(code) => navigate(`/materi?subtest=${code}`)}
              onOpenGenerate={(code, topicId) =>
                navigate(`/generate?subtest=${code}&topicId=${encodeURIComponent(topicId)}`)
              }
            />
          </div>
        </div>
      ) : (
        <section className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:gap-4" aria-label="Daftar riwayat sesi">
          {filteredSessions.map((session) => (
            <HistorySessionCard
              key={session.id ?? `${session.packageId}-${session.completedAt}`}
              session={session}
              onOpen={() => {
                if (typeof session.id === 'number') openResult(session.id);
              }}
              onDelete={() => void handleDelete(session.id)}
            />
          ))}
        </section>
      )}
    </main>
  );
}

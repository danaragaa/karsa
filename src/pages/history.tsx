import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, History } from 'lucide-react';
import { HistorySessionCard } from '../components/history/HistorySessionCard';
import { SubtestMasteryCard } from '../components/history/SubtestMasteryCard';
import { db, initAndSeedDb } from '../db/database';
import type { QuizSessionRecord } from '../types/snbt';
import type { TopicProgressRecord } from '../types/study';

type HistoryFilter = 'all' | 'simulation' | 'practice';

const FILTER_OPTIONS: { id: HistoryFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'simulation', label: 'Simulasi' },
  { id: 'practice', label: 'Latihan' },
];

export default function HistoryPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<QuizSessionRecord[]>([]);
  const [topicProgress, setTopicProgress] = useState<TopicProgressRecord[]>([]);
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() => Promise.all([db.sessions.toArray(), db.topicProgress.toArray()]))
      .then(([list, progress]) => {
        if (!active) return;
        const sorted = [...list].sort((a, b) => b.completedAt.localeCompare(a.completedAt));
        setSessions(sorted);
        setTopicProgress(progress);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredSessions = useMemo(() => {
    if (filter === 'simulation') return sessions.filter((s) => s.mode === 'simulation');
    if (filter === 'practice') return sessions.filter((s) => s.mode !== 'simulation');
    return sessions;
  }, [sessions, filter]);

  const summary = useMemo(() => {
    const totalQuestions = sessions.reduce((sum, s) => sum + s.totalQuestions, 0);
    const totalCorrect = sessions.reduce((sum, s) => sum + s.correctCount, 0);
    const avgAccuracy =
      totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    return { totalSessions: sessions.length, totalQuestions, avgAccuracy };
  }, [sessions]);

  const handleDelete = async (id?: number) => {
    if (typeof id !== 'number') return;
    await db.sessions.delete(id);
    setSessions((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom pb-8 flex flex-col gap-4">
      <header className="clay-card p-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="Kembali ke Dashboard"
          className="clay-btn w-9 h-9 rounded-xl flex items-center justify-center text-[#1D2042] shrink-0"
        >
          <ArrowLeft size={18} strokeWidth={1.75} />
        </button>
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-[#1D2042]">Riwayat Sesi</h1>
          <p className="text-xs text-[#7B84A6]">Pantau skor &amp; kecepatan latihanmu</p>
        </div>
      </header>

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

      {sessions.length > 0 && (
        <SubtestMasteryCard
          sessions={sessions}
          topicProgress={topicProgress}
          onOpenMateri={(code) => navigate(`/materi?subtest=${code}`)}
          onOpenGenerate={(topicId) => navigate(`/generate?topicId=${encodeURIComponent(topicId)}`)}
        />
      )}

      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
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
          <p className="text-sm text-[#7B84A6]">Memuat riwayat sesi…</p>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="clay-card p-6 flex flex-col items-center gap-3 text-center">
          <span className="clay-inset w-11 h-11 rounded-2xl flex items-center justify-center text-[#7B84A6]">
            <History size={20} />
          </span>
          <p className="text-sm font-medium text-[#1D2042]">Belum ada sesi tersimpan</p>
          <p className="text-xs text-[#7B84A6]">
            Selesaikan 1 sesi latihan atau simulasi untuk melihat riwayat dan analisis kecepatan.
          </p>
        </div>
      ) : (
        <section className="flex flex-col gap-3" aria-label="Daftar riwayat sesi">
          {filteredSessions.map((session) => (
            <HistorySessionCard
              key={session.id ?? `${session.packageId}-${session.completedAt}`}
              session={session}
              onOpen={() => {
                if (typeof session.id === 'number') {
                  navigate(`/result/${session.id}?from=history`, {
                    state: { from: '/history' },
                  });
                }
              }}
              onDelete={() => void handleDelete(session.id)}
            />
          ))}
        </section>
      )}
    </main>
  );
}

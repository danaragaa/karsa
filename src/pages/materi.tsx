import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronRight, StickyNote } from 'lucide-react';
import { BottomNav } from '../components/clay/BottomNav';
import { TopicDetailSheet } from '../components/study/TopicDetailSheet';
import {
  SUBTEST_FILTER_LIST,
  SYLLABUS_TOPICS,
  TIER_META,
  TIER_ORDER,
} from '../data/syllabus';
import { db, initAndSeedDb, saveTopicProgress } from '../db/database';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import type { SubtestCode } from '../types/snbt';
import type { TopicMasteryStatus, TopicProgressRecord } from '../types/study';

const STATUS_BADGE: Record<TopicMasteryStatus, { label: string; className: string }> = {
  belum: { label: 'Belum', className: 'clay-inset text-[#7B84A6]' },
  paham: { label: 'Paham', className: 'clay-feedback-doubt rounded-xl' },
  lulus: { label: 'Lulus', className: 'clay-feedback-correct rounded-xl' },
};

export default function MateriPage() {
  const [searchParams] = useSearchParams();
  const initialSubtest = SUBTEST_FILTER_LIST.find((s) => s.code === searchParams.get('subtest'))?.code ?? 'ALL';
  const [progressMap, setProgressMap] = useState<Record<string, TopicProgressRecord>>({});
  const [unmasteredErrorCount, setUnmasteredErrorCount] = useState(0);
  const [selectedSubtest, setSelectedSubtest] = useState<SubtestCode | 'ALL'>(initialSubtest);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() => Promise.all([db.topicProgress.toArray(), db.errorBank.toArray()]))
      .then(([records, errors]) => {
        if (!active) return;
        const map: Record<string, TopicProgressRecord> = {};
        records.forEach((rec) => {
          map[rec.topicId] = rec;
        });
        setProgressMap(map);
        setUnmasteredErrorCount(errors.filter((e) => !e.mastered).length);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Gagal memuat peta materi');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedTopic = useMemo(
    () => SYLLABUS_TOPICS.find((t) => t.id === selectedTopicId) ?? null,
    [selectedTopicId],
  );

  useHardwareBackHandler(selectedTopic !== null, () => setSelectedTopicId(null));

  const handleStatusChange = useCallback(async (topicId: string, status: TopicMasteryStatus) => {
    const saved = await saveTopicProgress(topicId, { status });
    setProgressMap((prev) => ({ ...prev, [topicId]: saved }));
  }, []);

  const handleSaveNotes = useCallback(async (topicId: string, personalNotes: string) => {
    const saved = await saveTopicProgress(topicId, { personalNotes });
    setProgressMap((prev) => ({ ...prev, [topicId]: saved }));
  }, []);

  const stats = useMemo(() => {
    let paham = 0;
    let lulus = 0;
    SYLLABUS_TOPICS.forEach((topic) => {
      const status = progressMap[topic.id]?.status;
      if (status === 'paham') paham += 1;
      else if (status === 'lulus') lulus += 1;
    });
    const mastered = paham + lulus;
    const total = SYLLABUS_TOPICS.length;
    return { paham, lulus, mastered, total, pct: total > 0 ? Math.round((mastered / total) * 100) : 0 };
  }, [progressMap]);

  const filteredTopics = useMemo(
    () =>
      selectedSubtest === 'ALL'
        ? SYLLABUS_TOPICS
        : SYLLABUS_TOPICS.filter((topic) => topic.subtest === selectedSubtest),
    [selectedSubtest],
  );

  if (loading || loadError) {
    return (
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
        <div className="clay-card p-6 w-full text-center">
          <p className={`text-sm font-medium ${loadError ? 'text-[#DC2626]' : 'text-[#7B84A6]'}`}>
            {loadError ?? 'Memuat peta materi'}
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-dvh">
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom-nav flex flex-col gap-4">
        <section
          className="clay-accent rounded-[26px] p-5 text-white flex flex-col gap-4"
          aria-label="Ringkasan progres materi"
        >
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-white">Peta Materi</h1>
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium text-white tabular-nums shrink-0">
              {stats.pct}% selesai
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              {stats.mastered} / {stats.total} topik
            </p>
            <div className="flex items-center justify-between text-xs text-white/85 tabular-nums">
              <span>Belajar bertahap dari 0 hingga HOTS</span>
              <span>{stats.lulus} lulus · {stats.paham} paham</span>
            </div>
            <div className="bg-white/25 h-2 w-full rounded-full overflow-hidden">
              <div
                className="bg-white h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.max(4, stats.pct)}%` }}
              />
            </div>
          </div>
        </section>

        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar py-4 px-3 -my-4 -mx-3"
          role="tablist"
          aria-label="Filter subtes peta materi"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedSubtest === 'ALL'}
            onClick={() => setSelectedSubtest('ALL')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold shrink-0 tabular-nums ${
              selectedSubtest === 'ALL' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
            }`}
          >
            Semua ({SYLLABUS_TOPICS.length})
          </button>
          {SUBTEST_FILTER_LIST.map(({ code, name }) => (
            <button
              key={code}
              type="button"
              role="tab"
              title={name}
              aria-selected={selectedSubtest === code}
              onClick={() => setSelectedSubtest(code)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold shrink-0 ${
                selectedSubtest === code ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
              }`}
            >
              {code}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-5">
          {TIER_ORDER.map((tier) => {
            const tierTopics = filteredTopics.filter((topic) => topic.tier === tier);
            if (tierTopics.length === 0) return null;

            return (
              <section key={tier} className="flex flex-col gap-2.5" aria-label={TIER_META[tier].label}>
                <div className="flex items-baseline justify-between gap-2 px-1">
                  <h2 className="text-sm font-semibold text-[#1D2042]">{TIER_META[tier].label}</h2>
                  <span className="text-[11px] font-medium text-[#7B84A6]">{TIER_META[tier].hint}</span>
                </div>

                <div className="flex flex-col gap-3">
                  {tierTopics.map((topic) => {
                    const rec = progressMap[topic.id];
                    const badge = STATUS_BADGE[rec?.status ?? 'belum'];
                    const hasNotes = Boolean(rec?.personalNotes.trim());

                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => setSelectedTopicId(topic.id)}
                        className="reading-surface p-4 text-left flex items-center justify-between gap-3 transition-transform active:scale-99"
                      >
                        <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <span className="clay-inset px-2 py-0.5 text-[11px] font-semibold text-[#1D2042] shrink-0">
                              {topic.subtest}
                            </span>
                            <span className={`px-2 py-0.5 text-[11px] font-semibold shrink-0 ${badge.className}`}>
                              {badge.label}
                            </span>
                            {hasNotes && (
                              <span className="text-[#5D6BFF] inline-flex items-center" aria-label="Memiliki catatan pribadi">
                                <StickyNote size={13} strokeWidth={2} />
                              </span>
                            )}
                          </div>
                          <h3 className="text-[15px] font-semibold leading-snug text-[#1D2042]">
                            {topic.title}
                          </h3>
                          <p className="text-xs text-[#7B84A6] tabular-nums">
                            {topic.keyFormulas.length} rumus kunci · {topic.commonTraps.length} jebakan umum
                          </p>
                        </div>
                        <ChevronRight size={18} strokeWidth={1.75} className="text-[#7B84A6] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      <BottomNav activeTab="materi" errorCount={unmasteredErrorCount} />

      {selectedTopic && (
        <TopicDetailSheet
          key={selectedTopic.id}
          topic={selectedTopic}
          progress={progressMap[selectedTopic.id]}
          onStatusChange={handleStatusChange}
          onSaveNotes={handleSaveNotes}
          onClose={() => setSelectedTopicId(null)}
        />
      )}
    </div>
  );
}

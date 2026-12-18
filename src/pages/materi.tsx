import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AppTopBar } from '../components/clay/AppTopBar';
import { BottomNav } from '../components/clay/BottomNav';
import { SyllabusSearchBar } from '../components/study/SyllabusSearchBar';
import { SyllabusTopicCard } from '../components/study/SyllabusTopicCard';
import { TopicDetailSheet } from '../components/study/TopicDetailSheet';
import { SYLLABUS_TOPICS, TIER_META, TIER_ORDER, SUBTEST_FILTER_LIST } from '../data/syllabus';
import { normalizeSubtestCode } from '../utils/subtest-code';
import { db, initAndSeedDb, saveTopicProgress } from '../db/database';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import type { SubtestCode } from '../types/snbt';
import type { TopicMasteryStatus, TopicProgressRecord } from '../types/study';
import { countDueErrors } from '../utils/srs-scheduler';
import { searchSyllabusTopics } from '../utils/syllabus-search';

const STATUS_BADGE: Record<TopicMasteryStatus, { label: string; className: string }> = {
  belum: { label: 'Belum', className: 'clay-inset text-[#7B84A6]' },
  paham: { label: 'Paham', className: 'clay-feedback-doubt rounded-xl' },
  lulus: { label: 'Lulus', className: 'clay-feedback-correct rounded-xl' },
};

export default function MateriPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSubtest = normalizeSubtestCode(searchParams.get('subtest')) ?? 'ALL';
  const [progressMap, setProgressMap] = useState<Record<string, TopicProgressRecord>>({});
  const [unmasteredErrorCount, setUnmasteredErrorCount] = useState(0);
  const [selectedSubtest, setSelectedSubtest] = useState<SubtestCode | 'ALL'>(initialSubtest);
  const [searchQuery, setSearchQuery] = useState('');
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
        setUnmasteredErrorCount(countDueErrors(errors));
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
  const searchHits = useMemo(() => searchSyllabusTopics(searchQuery), [searchQuery]);
  const isSearching = searchQuery.trim().length > 0;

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
      <main className="max-w-md lg:max-w-5xl mx-auto min-h-dvh px-4 lg:px-6 safe-top safe-bottom-nav lg:pb-8 flex flex-col gap-4">
        <AppTopBar
          title="Peta Materi"
          subtitle="Belajar bertahap dari 0 hingga HOTS"
          onBack={() => navigate('/')}
        />

        <section
          className="clay-accent rounded-3xl p-5 text-white flex flex-col gap-3"
          aria-label="Ringkasan progres materi"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              {stats.mastered} / {stats.total} topik
            </p>
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium text-white tabular-nums shrink-0">
              {stats.pct}% selesai
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-white/85 tabular-nums">
              <span>Progres penguasaan</span>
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

        <SyllabusSearchBar
          query={searchQuery}
          onQueryChange={setSearchQuery}
          hits={searchHits}
          progressMap={progressMap}
          statusBadge={STATUS_BADGE}
          onSelectTopic={setSelectedTopicId}
        />

        {!isSearching && (
          <>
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

        {selectedSubtest === 'LIP' && (
          <p className="reading-surface px-3.5 py-2.5 text-xs text-[#7B84A6] leading-relaxed">
            <strong className="text-[#1D2042]">LIP (Literasi Ilmu Pengetahuan · Sebelumnya LBI):</strong> Fokus penalaran teks ilmiah Saintek &amp; Soshum (bukan hafalan rumus/tanggal; kisi-kisi rinci 2027 belum dirilis penuh).
          </p>
        )}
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

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3 lg:gap-4">
                  {tierTopics.map((topic) => (
                    <SyllabusTopicCard
                      key={topic.id}
                      topic={topic}
                      record={progressMap[topic.id]}
                      statusBadge={STATUS_BADGE}
                      onSelect={setSelectedTopicId}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
          </>
        )}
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

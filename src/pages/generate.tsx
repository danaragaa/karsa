import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, ChevronDown, ChevronUp, Copy, Sparkles } from 'lucide-react';
import { BottomNav } from '../components/clay/BottomNav';
import { GeneratorForm } from '../components/generate/GeneratorForm';
import { ManualImportPanel } from '../components/generate/ManualImportPanel';
import { SYLLABUS_TOPICS } from '../data/syllabus';
import { db, initAndSeedDb } from '../db/database';
import type { TopicProgressRecord } from '../types/study';
import {
  buildSnbtGeneratorPrompt,
  createSeedSuffix,
  type GeneratorConfig,
  type GeneratorDifficulty,
} from '../utils/snbt-blueprint';

function mapTierToDifficulty(tier: 'fondasi' | 'inti' | 'hots'): GeneratorDifficulty {
  if (tier === 'fondasi') return 'fondasi';
  if (tier === 'hots') return 'hots';
  return 'utbk';
}

function createInitialConfig(topicIdParam: string | null): GeneratorConfig {
  const matched =
    (topicIdParam && SYLLABUS_TOPICS.find((t) => t.id === topicIdParam)) ||
    SYLLABUS_TOPICS[0];
  return {
    sourceType: 'topic',
    topicId: matched.id,
    customNotes: '',
    youtubeUrl: '',
    sourceText: '',
    subtests: [matched.subtest],
    questionCount: 5,
    difficulty: topicIdParam ? mapTierToDifficulty(matched.tier) : 'utbk',
    includeMixedTypes: true,
    randomizeAngle: true,
    seedSuffix: 's101',
  };
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy for Android WebView compatibility.
    }
  }
  const helper = document.createElement('textarea');
  helper.value = text;
  helper.setAttribute('readonly', '');
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(helper);
  return ok;
}

export default function GeneratePage() {
  const [searchParams] = useSearchParams();
  const topicIdParam = searchParams.get('topicId');

  const [config, setConfig] = useState<GeneratorConfig>(() =>
    createInitialConfig(topicIdParam),
  );
  const [progressMap, setProgressMap] = useState<Record<string, TopicProgressRecord>>({});
  const [existingPackageIds, setExistingPackageIds] = useState<string[]>([]);
  const [unmasteredErrorCount, setUnmasteredErrorCount] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [copyNotice, setCopyNotice] = useState<string | null>(null);
  const [rawJson, setRawJson] = useState('');

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() =>
        Promise.all([
          db.topicProgress.toArray(),
          db.packages.toArray(),
          db.errorBank.toArray(),
        ]),
      )
      .then(([records, pkgs, errors]) => {
        if (!active) return;
        const map: Record<string, TopicProgressRecord> = {};
        records.forEach((rec) => {
          map[rec.topicId] = rec;
        });
        setProgressMap(map);
        setExistingPackageIds(pkgs.map((p) => p.id));
        setUnmasteredErrorCount(errors.filter((e) => !e.mastered).length);

        const freshSeed = createSeedSuffix();
        setConfig((prev) => {
          const initialNotes =
            prev.sourceType === 'topic' && !prev.customNotes.trim()
              ? (map[prev.topicId]?.personalNotes ?? '')
              : prev.customNotes;
          return { ...prev, customNotes: initialNotes, seedSuffix: freshSeed };
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!copyNotice) return;
    const timerId = window.setTimeout(() => setCopyNotice(null), 2800);
    return () => window.clearTimeout(timerId);
  }, [copyNotice]);

  const builtPrompt = useMemo(() => buildSnbtGeneratorPrompt(config), [config]);

  const handleConfigPatch = useCallback((patch: Partial<GeneratorConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleTopicSelect = useCallback(
    (topicId: string) => {
      const topic = SYLLABUS_TOPICS.find((t) => t.id === topicId);
      if (!topic) return;
      setConfig((prev) => ({
        ...prev,
        topicId: topic.id,
        subtests: [topic.subtest],
        customNotes: progressMap[topic.id]?.personalNotes ?? '',
      }));
    },
    [progressMap],
  );

  const handleCopyPrompt = async () => {
    const ok = await copyTextWithFallback(builtPrompt);
    if (ok) {
      setCopyNotice('Prompt tersalin! Tempel ke ChatGPT, Gemini, atau Claude.');
      setConfig((prev) => ({ ...prev, seedSuffix: createSeedSuffix() }));
    } else {
      setShowPreview(true);
      setCopyNotice('Salin otomatis dibatasi — salin manual dari kotak pratinjau di bawah.');
    }
  };

  const handlePackageSaved = useCallback((savedId: string) => {
    setExistingPackageIds((prev) => (prev.includes(savedId) ? prev : [...prev, savedId]));
    setConfig((prev) => ({ ...prev, seedSuffix: createSeedSuffix() }));
  }, []);

  return (
    <div className="min-h-dvh">
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom-nav flex flex-col gap-4">
        <section
          className="clay-accent rounded-[26px] p-5 text-white flex flex-col gap-2"
          aria-label="Header generator soal"
        >
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-white">
              Generator Soal
            </h1>
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium text-white shrink-0">
              Mode Gratis
            </span>
          </div>
          <p className="text-xs leading-relaxed text-white/90">
            Susun prompt berpola UTBK-SNBT asli, jalankan di AI favoritmu tanpa API key,
            lalu tempel hasil JSON-nya langsung jadi paket latihan.
          </p>
        </section>

        <GeneratorForm
          config={config}
          onChange={handleConfigPatch}
          onTopicSelect={handleTopicSelect}
        />

        <section
          className="clay-card p-4 flex flex-col gap-3"
          aria-label="Langkah 1 salin prompt"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#1D2042]">
              Langkah 1 · Salin Prompt
            </h2>
            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              className="clay-pill px-2.5 py-1 text-[11px] font-semibold text-[#1D2042] inline-flex items-center gap-1"
            >
              {showPreview ? 'Tutup' : 'Pratinjau'}
              {showPreview ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyPrompt()}
            className="clay-accent w-full py-3 px-4 text-sm font-semibold text-white flex items-center justify-center gap-2"
          >
            {copyNotice ? <Check size={17} strokeWidth={2} /> : <Copy size={17} strokeWidth={1.75} />}
            Salin Prompt Terkalibrasi
          </button>

          {copyNotice && (
            <p role="status" className="reading-surface px-3.5 py-2.5 text-xs font-medium text-[#1D2042]">
              {copyNotice}
            </p>
          )}

          {showPreview && (
            <pre className="reading-surface p-3.5 max-h-56 overflow-y-auto whitespace-pre-wrap break-words text-xs leading-relaxed text-[#1D2042] font-sans">
              {builtPrompt}
            </pre>
          )}

          <div className="clay-inset px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#7B84A6]">
            <Sparkles size={14} strokeWidth={1.75} className="text-[#5D6BFF] shrink-0" />
            <span>Mode Otomatis via Gemini API hadir di tahap berikutnya.</span>
          </div>
        </section>

        <ManualImportPanel
          rawJson={rawJson}
          onRawJsonChange={setRawJson}
          existingPackageIds={existingPackageIds}
          onPackageSaved={handlePackageSaved}
        />
      </main>

      <BottomNav activeTab="generate" errorCount={unmasteredErrorCount} />
    </div>
  );
}

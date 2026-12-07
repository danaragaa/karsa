import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Layers, Settings } from 'lucide-react';
import { AppTopBar } from '../components/clay/AppTopBar';
import { BottomNav } from '../components/clay/BottomNav';
import { AiSettingsModal } from '../components/generate/AiSettingsModal';
import { AutoGeneratePanel } from '../components/generate/AutoGeneratePanel';
import { GeneratorForm } from '../components/generate/GeneratorForm';
import { ManualImportPanel } from '../components/generate/ManualImportPanel';
import { SUBTEST_FILTER_LIST, SYLLABUS_TOPICS } from '../data/syllabus';
import { DEFAULT_GEMINI_MODEL, getAiSettings, type AiSettings } from '../db/ai-settings';
import { db, initAndSeedDb } from '../db/database';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import type { TopicProgressRecord } from '../types/study';
import { generatePackageWithGemini } from '../utils/gemini-client';
import { copyTextWithFallback, type GeminiAttachment, type GeminiFailure, type GeminiStage } from '../utils/gemini-helpers';
import { buildSnbtGeneratorPrompt, createInitialGeneratorConfig, createSeedSuffix, type GeneratorConfig } from '../utils/snbt-blueprint';
import { countDueErrors } from '../utils/srs-scheduler';

export default function GeneratePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const topicIdParam = searchParams.get('topicId');
  const subtestParam = SUBTEST_FILTER_LIST.find((s) => s.code === searchParams.get('subtest'))?.code ?? null;
  const focusParam = searchParams.get('focus');

  const [config, setConfig] = useState<GeneratorConfig>(() => createInitialGeneratorConfig(topicIdParam, subtestParam, focusParam));
  const [attachment, setAttachment] = useState<GeminiAttachment | null>(null);
  const [aiSettings, setAiSettings] = useState<AiSettings>({ apiKey: '', modelId: DEFAULT_GEMINI_MODEL });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [progressMap, setProgressMap] = useState<Record<string, TopicProgressRecord>>({});
  const [existingPackageIds, setExistingPackageIds] = useState<string[]>([]);
  const [unmasteredErrorCount, setUnmasteredErrorCount] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [copyNotice, setCopyNotice] = useState<string | null>(null);
  const [rawJson, setRawJson] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [stage, setStage] = useState<GeminiStage | null>(null);
  const [apiError, setApiError] = useState<GeminiFailure | null>(null);
  const [apiSuccessNote, setApiSuccessNote] = useState<string | null>(null);
  const [scrollTicks, setScrollTicks] = useState({ summary: 0, panel: 0 });

  const abortRef = useRef<AbortController | null>(null);
  useHardwareBackHandler(settingsOpen, () => setSettingsOpen(false));

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() => Promise.all([db.topicProgress.toArray(), db.packages.toArray(), db.errorBank.toArray(), getAiSettings()]))
      .then(([records, pkgs, errors, loadedAi]) => {
        if (!active) return;
        const map: Record<string, TopicProgressRecord> = {};
        records.forEach((rec) => { map[rec.topicId] = rec; });
        setProgressMap(map);
        setExistingPackageIds(pkgs.map((p) => p.id));
        setUnmasteredErrorCount(countDueErrors(errors));
        setAiSettings(loadedAi);

        setConfig((prev) => ({
          ...prev,
          customNotes: prev.sourceType === 'topic' && !prev.customNotes.trim() ? (map[prev.topicId]?.personalNotes ?? '') : prev.customNotes,
          seedSuffix: createSeedSuffix(),
        }));
      })
      .catch(() => {});
    return () => {
      active = false;
      abortRef.current?.abort();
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

  const handleAttachmentChange = useCallback((next: GeminiAttachment | null) => {
    setAttachment(next);
    setConfig((prev) => ({ ...prev, fileName: next?.fileName }));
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

  const copyPromptAndRotate = async () => {
    const ok = await copyTextWithFallback(builtPrompt);
    if (ok) {
      setCopyNotice('Prompt tersalin! Tempel ke ChatGPT, Gemini, atau Claude.');
      setConfig((prev) => ({ ...prev, seedSuffix: createSeedSuffix() }));
    } else {
      setShowPreview(true);
      setCopyNotice('Salin otomatis dibatasi — salin manual dari kotak pratinjau di bawah.');
    }
  };

  const handleGenerateAuto = async () => {
    if (!aiSettings.apiKey.trim()) {
      setSettingsOpen(true);
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsGenerating(true);
    setStage('generating');
    setApiError(null);
    setApiSuccessNote(null);

    try {
      const outcome = await generatePackageWithGemini({
        apiKey: aiSettings.apiKey,
        modelId: aiSettings.modelId,
        config,
        prompt: builtPrompt,
        attachment,
        signal: controller.signal,
        onStage: setStage,
      });

      if (outcome.ok) {
        setRawJson(outcome.data.extractedJson);
        setApiSuccessNote(
          outcome.repaired
            ? 'Paket soal siap (format JSON diperbaiki otomatis).'
            : 'Paket soal berhasil dibuat! Ketuk Simpan & Latihan di bawah.',
        );
        setConfig((prev) => ({ ...prev, seedSuffix: createSeedSuffix() }));
        setScrollTicks((prev) => ({ ...prev, summary: prev.summary + 1 }));
      } else {
        setApiError(outcome);
        if (outcome.rawOutput) setRawJson(outcome.rawOutput);
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setIsGenerating(false);
      setStage(null);
    }
  };

  const handleFallbackToManual = async () => {
    await copyPromptAndRotate();
    setScrollTicks((prev) => ({ ...prev, panel: prev.panel + 1 }));
  };

  const handlePackageSaved = useCallback((savedId: string) => {
    setExistingPackageIds((prev) => (prev.includes(savedId) ? prev : [...prev, savedId]));
    setConfig((prev) => ({ ...prev, seedSuffix: createSeedSuffix() }));
  }, []);

  return (
    <div className="min-h-dvh">
      <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom-nav flex flex-col gap-4">
        <AppTopBar
          title="Generator Soal"
          subtitle="Gemini API & Mode Gratis"
          onBack={() => navigate('/')}
          trailing={
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="clay-btn px-3 py-2 text-xs font-semibold text-[#1D2042] inline-flex items-center gap-1.5 shrink-0"
            >
              <Settings size={14} strokeWidth={2} className="text-[#5D6BFF]" />
              {aiSettings.apiKey.trim() ? 'API Siap' : 'Atur API'}
            </button>
          }
        />

        <section className="clay-accent rounded-[24px] p-4 text-white flex flex-col gap-3" aria-label="Pintasan perakit Try Out">
          <p className="text-xs leading-relaxed text-white/95">
            Buat paket soal UTBK-SNBT terkalibrasi otomatis via Gemini API atau Mode Gratis salin-tempel tanpa kuota.
          </p>
          <button
            type="button"
            onClick={() => navigate('/tryout-builder')}
            className="clay-btn-hero w-full py-2.5 px-3.5 text-xs font-semibold text-white flex items-center justify-center gap-1.5"
          >
            <Layers size={14} strokeWidth={2} />
            Rakit Try Out 195 Menit (160 Soal)
          </button>
        </section>

        <GeneratorForm
          config={config}
          attachment={attachment}
          onChange={handleConfigPatch}
          onTopicSelect={handleTopicSelect}
          onAttachmentChange={handleAttachmentChange}
        />

        <AutoGeneratePanel
          aiSettings={aiSettings}
          builtPrompt={builtPrompt}
          attachedFileName={config.sourceType === 'file' ? attachment?.fileName : undefined}
          isGenerating={isGenerating}
          stage={stage}
          apiError={apiError}
          apiSuccessNote={apiSuccessNote}
          copyNotice={copyNotice}
          showPreview={showPreview}
          onTogglePreview={() => setShowPreview((prev) => !prev)}
          onGenerateAuto={() => void handleGenerateAuto()}
          onCancelAuto={() => abortRef.current?.abort()}
          onOpenSettings={() => setSettingsOpen(true)}
          onCopyPrompt={() => void copyPromptAndRotate()}
          onFallbackToManual={() => void handleFallbackToManual()}
        />

        <ManualImportPanel
          rawJson={rawJson}
          onRawJsonChange={setRawJson}
          existingPackageIds={existingPackageIds}
          onPackageSaved={handlePackageSaved}
          autoScrollSummaryTick={scrollTicks.summary}
          autoScrollPanelTick={scrollTicks.panel}
        />
      </main>

      <BottomNav activeTab="generate" errorCount={unmasteredErrorCount} />

      {settingsOpen && (
        <AiSettingsModal settings={aiSettings} onSaved={setAiSettings} onClose={() => setSettingsOpen(false)} />
      )}
    </div>
  );
}

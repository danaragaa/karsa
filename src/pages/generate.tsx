import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Layers, Settings } from 'lucide-react';
import { AppTopBar } from '../components/clay/AppTopBar';
import { BottomNav } from '../components/clay/BottomNav';
import { AiSettingsModal } from '../components/generate/AiSettingsModal';
import { AutoGeneratePanel } from '../components/generate/AutoGeneratePanel';
import { GenerateDesktopAiCard } from '../components/generate/GenerateDesktopAiCard';
import { GeneratorForm } from '../components/generate/GeneratorForm';
import { ManualImportPanel } from '../components/generate/ManualImportPanel';
import { SUBTEST_FILTER_LIST, SYLLABUS_TOPICS } from '../data/syllabus';
import { DEFAULT_GEMINI_PROFILE, hasProviderAccess } from '../utils/ai/ai-presets';
import { useActiveAiProfile } from '../hooks/useActiveAiProfile';
import { db, initAndSeedDb } from '../db/database';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import type { TopicProgressRecord } from '../types/study';
import { copyTextWithFallback, type GeminiAttachment, type GeminiGenerateOutcome } from '../utils/gemini-helpers';
import { buildSnbtGeneratorPrompt, createInitialGeneratorConfig, createSeedSuffix, type GeneratorConfig } from '../utils/snbt-blueprint';
import { buildSnbtMarkdownPrompt } from '../utils/snbt-markdown-prompt';
import type { SmartImportFormat } from '../utils/smart-package-import';
import { countDueErrors } from '../utils/srs-scheduler';
import { useAiGeneration } from '../hooks/useAiGeneration';

export default function GeneratePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const topicIdParam = searchParams.get('topicId');
  const subtestParam = SUBTEST_FILTER_LIST.find((s) => s.code === searchParams.get('subtest'))?.code ?? null;
  const focusParam = searchParams.get('focus');

  const [config, setConfig] = useState<GeneratorConfig>(() => createInitialGeneratorConfig(topicIdParam, subtestParam, focusParam));
  const [attachment, setAttachment] = useState<GeminiAttachment | null>(null);
  const { profile: activeProfile, loadError } = useActiveAiProfile();
  const profile = activeProfile ?? DEFAULT_GEMINI_PROFILE;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [progressMap, setProgressMap] = useState<Record<string, TopicProgressRecord>>({});
  const [existingPackageIds, setExistingPackageIds] = useState<string[]>([]);
  const [unmasteredErrorCount, setUnmasteredErrorCount] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [promptFormat, setPromptFormat] = useState<SmartImportFormat>('markdown');
  const [copyNotice, setCopyNotice] = useState<string | null>(null);
  const [rawJson, setRawJson] = useState('');
  const [scrollTicks, setScrollTicks] = useState({ summary: 0, panel: 0 });

  const onGenerateResult = useCallback((outcome: GeminiGenerateOutcome) => {
    if (outcome.ok) {
      setRawJson(outcome.data.extractedJson);
      setConfig((prev) => ({ ...prev, seedSuffix: createSeedSuffix() }));
      setScrollTicks((prev) => ({ ...prev, summary: prev.summary + 1 }));
    } else if (outcome.rawOutput) {
      setRawJson(outcome.rawOutput);
    }
  }, []);
  const { isGenerating, stage, apiError, apiSuccessNote, run, retry, cancel } = useAiGeneration(onGenerateResult);
  useHardwareBackHandler(settingsOpen, () => setSettingsOpen(false));

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() => Promise.all([db.topicProgress.toArray(), db.packages.toArray(), db.errorBank.toArray()]))
      .then(([records, pkgs, errors]) => {
        if (!active) return;
        const map: Record<string, TopicProgressRecord> = {};
        records.forEach((rec) => { map[rec.topicId] = rec; });
        setProgressMap(map);
        setExistingPackageIds(pkgs.map((p) => p.id));
        setUnmasteredErrorCount(countDueErrors(errors));

        setConfig((prev) => ({
          ...prev,
          customNotes: prev.sourceType === 'topic' && !prev.customNotes.trim() ? (map[prev.topicId]?.personalNotes ?? '') : prev.customNotes,
          seedSuffix: createSeedSuffix(),
        }));
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!copyNotice) return;
    const timerId = window.setTimeout(() => setCopyNotice(null), 2800);
    return () => window.clearTimeout(timerId);
  }, [copyNotice]);

  const builtPrompt = useMemo(() => buildSnbtGeneratorPrompt(config), [config]);
  const builtManualPrompt = useMemo(
    () => (promptFormat === 'markdown' ? buildSnbtMarkdownPrompt(config) : builtPrompt),
    [promptFormat, config, builtPrompt],
  );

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
    const ok = await copyTextWithFallback(builtManualPrompt);
    if (ok) {
      setCopyNotice('Prompt tersalin! Tempel ke ChatGPT, Gemini, atau Claude.');
      setConfig((prev) => ({ ...prev, seedSuffix: createSeedSuffix() }));
    } else {
      setShowPreview(true);
      setCopyNotice('Salin otomatis dibatasi — salin manual dari kotak pratinjau di bawah.');
    }
  };

  const handleGenerateAuto = () => {
    if (!hasProviderAccess(profile)) {
      setSettingsOpen(true);
      return;
    }
    void run({ profile, config, prompt: builtPrompt, attachment });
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
      <main className="max-w-md lg:max-w-5xl mx-auto min-h-dvh px-4 lg:px-6 safe-top safe-bottom-nav lg:pb-8 flex flex-col gap-4">
        <AppTopBar
          title="Buat Soal"
          subtitle="Otomatis via AI atau Mode Gratis"
          onBack={() => navigate('/')}
          trailing={
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={'Profil Aktif · ' + profile.name + ' · ' + profile.model}
              className="clay-btn min-h-11 px-3 py-2 text-xs font-semibold text-[#1D2042] inline-flex items-center gap-1.5 shrink-0"
            >
              <Settings size={14} strokeWidth={2} className="text-[#5D6BFF]" />
              <span className="max-w-24 truncate">{profile.name}</span>
            </button>
          }
        />

        <section
          className="clay-accent rounded-3xl p-4 text-white flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
          aria-label="Pintasan susun Try Out"
        >
          <p className="text-xs leading-relaxed text-white/95">
            Buat paket soal UTBK-SNBT otomatis via AI atau Mode Gratis salin-tempel tanpa batas kuota.
          </p>
          <button
            type="button"
            onClick={() => navigate('/tryout-builder')}
            className="clay-btn-hero w-full lg:w-auto lg:shrink-0 min-h-11 py-2.5 px-4 text-xs font-semibold text-white flex items-center justify-center gap-1.5"
          >
            <Layers size={14} strokeWidth={2} />
            Susun Try Out (160 Soal · 195 Menit)
          </button>
        </section>

        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <GeneratorForm
              config={config}
              attachment={attachment}
              onChange={handleConfigPatch}
              onTopicSelect={handleTopicSelect}
              onAttachmentChange={handleAttachmentChange}
            />
          </div>

          <div className="flex flex-col gap-4 lg:col-span-5 lg:sticky lg:top-6">
            <GenerateDesktopAiCard
              profileName={profile.name}
              modelName={profile.model}
              onOpenSettings={() => setSettingsOpen(true)}
            />

            <AutoGeneratePanel
              profile={profile}
              manualPrompt={builtManualPrompt}
              promptFormat={promptFormat}
              onPromptFormatChange={setPromptFormat}
              attachedFileName={config.sourceType === 'file' ? attachment?.fileName : undefined}
              isGenerating={isGenerating}
              stage={stage}
              apiError={apiError}
              apiSuccessNote={apiSuccessNote}
              copyNotice={copyNotice}
              showPreview={showPreview}
              onTogglePreview={() => setShowPreview((prev) => !prev)}
              onGenerateAuto={handleGenerateAuto}
              onRetry={retry}
              canRetry={['TIMEOUT', 'NETWORK_ERROR', 'QUOTA_EXCEEDED'].includes(apiError?.code ?? '')}
              onCancelAuto={cancel}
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
          </div>
        </div>
      </main>

      {settingsOpen && loadError && <p role="alert" className="reading-surface p-3">{loadError}</p>}
      <BottomNav activeTab="generate" errorCount={unmasteredErrorCount} />

      {settingsOpen && activeProfile && (
        <AiSettingsModal settings={activeProfile} onClose={() => setSettingsOpen(false)} />
      )}
    </div>
  );
}

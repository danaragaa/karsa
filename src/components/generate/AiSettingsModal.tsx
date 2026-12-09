import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Trash2, Wifi } from 'lucide-react';
import { clearApiKey, GEMINI_MODEL_PRESETS, normalizeModelId, saveAiSettings, type AiSettings } from '../../db/ai-settings';
import { testProviderConnection } from '../../utils/ai/ai-client';
import { DEFAULT_GEMINI_PROFILE, hasProviderAccess } from '../../utils/ai/ai-presets';
import { saveAiProfile } from '../../utils/ai/ai-storage';
import type { AiProviderProfile } from '../../utils/ai/ai-types';
import { BottomSheet } from '../clay/BottomSheet';

interface AiSettingsModalProps {
  settings: AiProviderProfile | AiSettings;
  onSaved?: (next: AiProviderProfile | AiSettings) => void;
  onClose: () => void;
}

export function AiSettingsModal({ settings, onSaved, onClose }: AiSettingsModalProps) {
  const legacySettings = !('protocol' in settings);
  const profile = legacySettings
    ? { ...DEFAULT_GEMINI_PROFILE, apiKey: settings.apiKey, model: settings.modelId }
    : settings;
  const [apiKey, setApiKey] = useState(profile.apiKey);
  const [modelId, setModelId] = useState(profile.model);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testFeedback, setTestFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const isGemini = profile.protocol === 'gemini';
  const normalizedDraft = isGemini ? normalizeModelId(modelId) : modelId.trim();
  const draft = { ...profile, apiKey: apiKey.trim(), model: normalizedDraft };

  const handleTest = async () => {
    if (testing) return;
    setTesting(true);
    setTestFeedback(null);
    try {
      await testProviderConnection(draft);
      setTestFeedback({ ok: true, text: 'Koneksi berhasil · Model ' + draft.model + ' ditemukan.' });
    } catch (error) {
      setTestFeedback({ ok: false, text: error instanceof Error ? error.message : 'Tes koneksi gagal.' });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const saved = legacySettings ? await saveAiSettings({ apiKey, modelId }) : await saveAiProfile(draft);
      onSaved?.(saved);
      onClose();
    } catch {
      setTestFeedback({ ok: false, text: 'Pengaturan gagal disimpan di perangkat.' });
    } finally {
      setSaving(false);
    }
  };

  const handleClearKey = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const saved = legacySettings
        ? await clearApiKey()
        : await saveAiProfile({ ...profile, apiKey: '' });
      setApiKey('');
      setTestFeedback(null);
      onSaved?.(saved);
    } catch {
      setTestFeedback({ ok: false, text: 'API key gagal dihapus dari perangkat.' });
    } finally {
      setSaving(false);
    }
  };

  const activePreset = isGemini && GEMINI_MODEL_PRESETS.find((p) => p.id === normalizedDraft);

  return (
    <BottomSheet
      ariaLabel={'Pengaturan ' + profile.name}
      title={'Pengaturan ' + profile.name}
      leading={
        <span className="clay-inset w-9 h-9 rounded-xl flex items-center justify-center text-[#5D6BFF] shrink-0">
          <KeyRound size={17} strokeWidth={1.75} />
        </span>
      }
      onClose={onClose}
    >

        <div className="flex flex-col gap-1.5">
          <label htmlFor="gemini-api-key-input" className="text-xs font-semibold text-[#1D2042]">
            API Key ({profile.name})
          </label>
          <div className="relative">
            <input
              id="gemini-api-key-input"
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                if (testFeedback) setTestFeedback(null);
              }}
              autoComplete="off"
              spellCheck={false}
              placeholder={isGemini ? 'AIza...' : 'API key'}
              className="reading-surface w-full pl-3.5 pr-11 py-2.5 text-sm text-[#1D2042] placeholder:text-[#7B84A6] focus:outline-none focus:ring-2 focus:ring-[#5D6BFF]/40"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              aria-label={showKey ? 'Sembunyikan API Key' : 'Tampilkan API Key'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#7B84A6]"
            >
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-[#7B84A6]">
            Key disimpan di perangkat ini dan digunakan untuk menghubungi {profile.name}.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-[#1D2042]">Model {profile.name}</span>
          <div className="flex flex-wrap gap-2">
            {isGemini && GEMINI_MODEL_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                aria-pressed={normalizedDraft === preset.id}
                onClick={() => {
                  setModelId(preset.id);
                  if (testFeedback) setTestFeedback(null);
                }}
                className={`py-2 px-3 text-xs font-semibold whitespace-nowrap ${
                  normalizedDraft === preset.id
                    ? 'clay-pill-accent text-white'
                    : 'clay-pill text-[#1D2042]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] font-medium text-[#7B84A6]">
            {activePreset ? activePreset.desc : 'Menggunakan Custom Model ID'}
          </p>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-[#7B84A6]">
              Custom Model ID (bisa diubah kapan saja tanpa rebuild APK)
            </span>
            <input
              type="text"
              value={modelId}
              onChange={(e) => {
                setModelId(e.target.value);
                if (testFeedback) setTestFeedback(null);
              }}
              spellCheck={false}
              placeholder={profile.model}
              className="reading-surface w-full px-3.5 py-2 text-xs font-medium text-[#1D2042] focus:outline-none focus:ring-2 focus:ring-[#5D6BFF]/40"
            />
          </label>
        </div>

        <button
          type="button"
          disabled={testing || !hasProviderAccess(draft) || !draft.model}
          onClick={() => void handleTest()}
          className="clay-btn w-full py-2.5 px-4 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-2 disabled:opacity-45"
        >
          <Wifi size={15} strokeWidth={1.75} className="text-[#5D6BFF]" />
          {testing ? 'Menguji koneksi...' : 'Tes Koneksi'}
        </button>

        {testFeedback && (
          <div
            role="status"
            className={`rounded-2xl p-3 text-xs leading-relaxed flex items-start gap-2 ${
              testFeedback.ok ? 'clay-feedback-correct' : 'clay-feedback-wrong'
            }`}
          >
            {testFeedback.ok && <CheckCircle2 size={15} className="shrink-0 mt-0.5" />}
            <span>{testFeedback.text}</span>
          </div>
        )}

        <div className="flex items-center gap-2 pt-1">
          {profile.apiKey && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleClearKey()}
              className="clay-btn px-3.5 py-3 text-xs font-semibold text-[#DC2626] inline-flex items-center gap-1.5 shrink-0"
            >
              <Trash2 size={14} strokeWidth={2} />
              Hapus Key
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="clay-accent flex-1 py-3 px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </div>
    </BottomSheet>
  );
}

import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Trash2, Wifi, X } from 'lucide-react';
import {
  clearApiKey,
  GEMINI_MODEL_PRESETS,
  normalizeModelId,
  saveAiSettings,
  type AiSettings,
} from '../../db/ai-settings';
import { testGeminiConnection } from '../../utils/gemini-client';

interface AiSettingsModalProps {
  settings: AiSettings;
  onSaved: (next: AiSettings) => void;
  onClose: () => void;
}

export function AiSettingsModal({ settings, onSaved, onClose }: AiSettingsModalProps) {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [modelId, setModelId] = useState(settings.modelId);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testFeedback, setTestFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleTest = async () => {
    if (testing) return;
    setTesting(true);
    setTestFeedback(null);
    try {
      const res = await testGeminiConnection(apiKey, modelId);
      setTestFeedback(
        res.ok
          ? { ok: true, text: `Koneksi berhasil · Model ${res.modelId} siap digunakan.` }
          : { ok: false, text: res.message },
      );
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const saved = await saveAiSettings({ apiKey, modelId });
      onSaved(saved);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleClearKey = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const next = await clearApiKey();
      setApiKey('');
      setTestFeedback(null);
      onSaved(next);
    } finally {
      setSaving(false);
    }
  };

  const normalizedDraft = normalizeModelId(modelId);
  const activePreset = GEMINI_MODEL_PRESETS.find((p) => p.id === normalizedDraft);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan AI Gemini"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1D2042]/45 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="clay-card w-full max-w-md p-5 flex flex-col gap-4 max-h-[88dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="clay-inset w-9 h-9 rounded-xl flex items-center justify-center text-[#5D6BFF]">
              <KeyRound size={17} strokeWidth={1.75} />
            </span>
            <h2 className="text-base font-semibold text-[#1D2042]">Pengaturan Gemini AI</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan AI"
            className="clay-btn w-9 h-9 rounded-xl flex items-center justify-center text-[#1D2042]"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="gemini-api-key-input" className="text-xs font-semibold text-[#1D2042]">
            Gemini API Key (Google AI Studio)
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
              placeholder="AIza..."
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
            Disimpan 100% lokal di perangkat ini (IndexedDB). Tidak pernah dikirim ke server lain selain Google Gemini API.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-[#1D2042]">Model Gemini</span>
          <div className="flex flex-wrap gap-2">
            {GEMINI_MODEL_PRESETS.map((preset) => (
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
              placeholder="gemini-4-hydrogen"
              className="reading-surface w-full px-3.5 py-2 text-xs font-medium text-[#1D2042] focus:outline-none focus:ring-2 focus:ring-[#5D6BFF]/40"
            />
          </label>
        </div>

        <button
          type="button"
          disabled={testing || !apiKey.trim()}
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
          {settings.apiKey && (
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
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Eye, EyeOff, List } from 'lucide-react';
import { AI_PRESETS } from '../../utils/ai/ai-presets';
import type { AiProtocol, AiProviderProfile } from '../../utils/ai/ai-types';
import { ModelPickerSheet } from './ModelPickerSheet';

interface AiProfileFormProps {
  profile: AiProviderProfile;
  onChange: (profile: AiProviderProfile) => void;
}

const protocols: { id: AiProtocol; label: string }[] = [
  { id: 'openai-compat', label: 'OpenAI-Compat' },
  { id: 'gemini', label: 'Gemini' },
  { id: 'anthropic', label: 'Anthropic' },
];

export function AiProfileForm({ profile, onChange }: AiProfileFormProps) {
  const [showKey, setShowKey] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const update = (patch: Partial<AiProviderProfile>) => onChange({ ...profile, ...patch });

  const choosePreset = (preset: (typeof AI_PRESETS)[number]) => {
    const usePresetName = !profile.name.trim() || profile.name === 'Profil Baru'
      || AI_PRESETS.some(item => item.name === profile.name);
    update({
      protocol: preset.protocol,
      baseUrl: preset.baseUrl,
      ...(usePresetName ? { name: preset.name } : {}),
    });
  };

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-4">
      <label className="flex flex-col gap-1.5 lg:col-span-1 lg:order-1">
        <span className="text-sm font-semibold text-(--text-primary)">Nama profil</span>
        <input
          value={profile.name}
          maxLength={40}
          onChange={event => update({ name: event.target.value })}
          placeholder="Contoh: OpenRouter Belajar"
          className="reading-surface min-h-11 w-full rounded-2xl border-(--border-reading) px-3.5 text-sm text-(--text-primary) focus:outline-none focus:ring-2 focus:ring-(--accent-primary)"
        />
      </label>

      <div className="flex flex-col gap-2 lg:col-span-2 lg:order-3">
        <h3 className="text-sm font-semibold text-(--text-primary)">Preset Cepat</h3>
        <div className="flex flex-wrap gap-2">
          {AI_PRESETS.map(preset => (
            <button
              type="button"
              key={preset.name}
              onClick={() => choosePreset(preset)}
              className={'clay-pill min-h-11 min-w-11 rounded-2xl px-3 text-xs font-semibold text-(--text-primary) ' + (profile.baseUrl === preset.baseUrl && profile.protocol === preset.protocol ? 'ring-2 ring-(--accent-primary)' : '')}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <fieldset className="flex flex-col gap-2 lg:col-span-1 lg:order-2">
        <legend className="mb-2 text-sm font-semibold text-(--text-primary)">Protokol</legend>
        <div className="clay-inset grid grid-cols-3 gap-1.5 rounded-3xl p-1.5">
          {protocols.map(protocol => (
            <button
              type="button"
              key={protocol.id}
              aria-pressed={profile.protocol === protocol.id}
              onClick={() => update({ protocol: protocol.id })}
              className={'min-h-11 min-w-11 rounded-2xl px-1 text-xs font-semibold wrap-break-word ' + (profile.protocol === protocol.id ? 'clay-pill-accent text-white' : 'text-(--text-muted)')}
            >
              {protocol.label}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1.5 lg:col-span-2 lg:order-4">
        <span className="text-sm font-semibold text-(--text-primary)">Base URL</span>
        <input
          value={profile.baseUrl}
          onChange={event => update({ baseUrl: event.target.value })}
          placeholder="https://.../v1 atau http://localhost:11434/v1"
          spellCheck={false}
          className="reading-surface min-h-11 w-full rounded-2xl border-(--border-reading) px-3.5 text-sm text-(--text-primary) wrap-break-word focus:outline-none focus:ring-2 focus:ring-(--accent-primary)"
        />
      </label>

      <label className="flex flex-col gap-1.5 lg:col-span-1 lg:order-5">
        <span className="text-sm font-semibold text-(--text-primary)">API Key</span>
        <span className="relative">
          <input
            type={showKey ? 'text' : 'password'}
            value={profile.apiKey}
            onChange={event => update({ apiKey: event.target.value })}
            autoComplete="off"
            spellCheck={false}
            placeholder="Masukkan API key"
            className="reading-surface min-h-11 w-full rounded-2xl border-(--border-reading) py-2 pl-3.5 pr-14 text-sm text-(--text-primary) focus:outline-none focus:ring-2 focus:ring-(--accent-primary)"
          />
          <button
            type="button"
            onClick={() => setShowKey(value => !value)}
            aria-label={showKey ? 'Sembunyikan API key' : 'Tampilkan API key'}
            className="clay-btn absolute right-1 top-1/2 min-h-11 min-w-11 -translate-y-1/2 rounded-xl text-(--text-primary) flex items-center justify-center"
          >
            {showKey ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </span>
        <span className="text-xs leading-relaxed text-(--text-muted)">Key tersimpan lokal di perangkat dan dikirim langsung ke provider yang dipilih.</span>
      </label>

      <div className="flex flex-col gap-1.5 lg:col-span-1 lg:order-6">
        <label htmlFor="profile-manual-model" className="text-sm font-semibold text-(--text-primary)">Model Aktif · ID Model Manual</label>
        <div className="flex flex-col gap-2">
          <input
            id="profile-manual-model"
            value={profile.model}
            onChange={event => update({ model: event.target.value })}
            placeholder="Masukkan ID model"
            spellCheck={false}
            className="reading-surface min-h-11 min-w-0 rounded-2xl border-(--border-reading) px-3 text-sm text-(--text-primary) wrap-break-word focus:outline-none focus:ring-2 focus:ring-(--accent-primary)"
          />
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="clay-btn min-h-11 min-w-11 rounded-2xl px-3 text-xs font-semibold text-(--text-primary) inline-flex items-center justify-center gap-1.5"
          >
            <List size={16} />
            <span>Muat &amp; Pilih Model</span>
          </button>
        </div>
      </div>

      {pickerOpen && (
        <ModelPickerSheet
          profile={profile}
          onPick={model => {
            update({ model });
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}

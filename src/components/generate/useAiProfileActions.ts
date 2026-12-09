import { useState, type Dispatch, type SetStateAction } from 'react';
import { DEFAULT_GEMINI_PROFILE } from '../../utils/ai/ai-presets';
import { generateAiText } from '../../utils/ai/ai-client';
import { deleteAiProfile, saveAiProfile, setActiveAiProfile } from '../../utils/ai/ai-storage';
import type { AiProviderProfile } from '../../utils/ai/ai-types';

interface AiProfileActionsOptions {
  draft: AiProviderProfile;
  profiles: AiProviderProfile[];
  activeId: string;
  setProfiles: Dispatch<SetStateAction<AiProviderProfile[]>>;
  setActiveId: Dispatch<SetStateAction<string>>;
  setDraft: Dispatch<SetStateAction<AiProviderProfile>>;
  onSaved: (profile: AiProviderProfile) => void;
  onClose: () => void;
}

export function useAiProfileActions({
  draft, profiles, activeId, setProfiles, setActiveId, setDraft, onSaved, onClose,
}: AiProfileActionsOptions) {
  const [busy, setBusy] = useState(false);
  const [pickerStatus, setPickerStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [testStatus, setTestStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSelect = async (profile: AiProviderProfile) => {
    if (busy || profile.id === activeId) return;
    setBusy(true);
    try {
      await saveAiProfile(draft);
      await setActiveAiProfile(profile.id);
      setProfiles(items => items.map(item => item.id === draft.id ? draft : item));
      setActiveId(profile.id);
      setDraft(profile);
      setPickerStatus(null);
      setTestStatus(null);
      onSaved(profile);
    } catch {
      setPickerStatus({ ok: false, text: 'Profil gagal disimpan. Periksa ruang penyimpanan perangkat.' });
    } finally {
      setBusy(false);
    }
  };

  const handleNew = async () => {
    if (busy) return;
    const profile: AiProviderProfile = {
      ...DEFAULT_GEMINI_PROFILE,
      id: crypto.randomUUID(),
      name: 'Profil Baru',
      protocol: 'openai-compat',
      baseUrl: '',
      apiKey: '',
      model: '',
    };
    setBusy(true);
    try {
      await saveAiProfile(draft);
      await saveAiProfile(profile);
      await setActiveAiProfile(profile.id);
      setProfiles(items => [...items.map(item => item.id === draft.id ? draft : item), profile]);
      setActiveId(profile.id);
      setDraft(profile);
      setPickerStatus(null);
      setTestStatus(null);
      onSaved(profile);
    } catch {
      setPickerStatus({ ok: false, text: 'Profil baru gagal disimpan di perangkat.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (busy || profiles.length <= 1) return;
    setBusy(true);
    try {
      const config = await deleteAiProfile(draft.id);
      const selected = config.profiles.find(profile => profile.id === config.activeProfileId) ?? config.profiles[0];
      setProfiles(config.profiles);
      setActiveId(config.activeProfileId);
      setDraft(selected);
      setPickerStatus({ ok: true, text: 'Profil berhasil dihapus.' });
      setTestStatus(null);
      onSaved(selected);
    } catch {
      setPickerStatus({ ok: false, text: 'Profil gagal dihapus dari perangkat.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const saved = { ...draft, name: draft.name.trim() || 'Profil AI' };
      await saveAiProfile(saved);
      await setActiveAiProfile(saved.id);
      setProfiles(items => items.map(item => item.id === saved.id ? saved : item));
      setDraft(saved);
      setActiveId(saved.id);
      onSaved(saved);
      onClose();
    } catch {
      setPickerStatus({ ok: false, text: 'Pengaturan gagal disimpan di perangkat.' });
    } finally {
      setBusy(false);
    }
  };

  const handleTest = async () => {
    if (busy) return;
    setBusy(true);
    setTestStatus(null);
    const started = performance.now();
    try {
      await generateAiText(draft, {
        systemPrompt: 'Balas dengan satu kalimat singkat.',
        userPrompt: 'Tulis: Koneksi berhasil.',
        temperature: 0,
        timeoutMs: 20_000,
      });
      const elapsed = Math.round(performance.now() - started);
      setTestStatus({ ok: true, text: 'Koneksi berhasil · ' + draft.name + ' · ' + draft.model + ' · ' + elapsed + ' ms.' });
    } catch (error) {
      setTestStatus({ ok: false, text: error instanceof Error ? error.message : 'Tes koneksi gagal. Periksa Base URL, API key, dan model.' });
    } finally {
      setBusy(false);
    }
  };

  return { busy, pickerStatus, testStatus, setPickerStatus, setTestStatus, handleSelect, handleNew, handleDelete, handleSave, handleTest };
}

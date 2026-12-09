import { DEFAULT_GEMINI_PROFILE } from '../utils/ai/ai-presets.ts';
import { getAiConfig, saveAiProfile, setActiveAiProfile } from '../utils/ai/ai-storage.ts';

export const DEFAULT_GEMINI_MODEL = DEFAULT_GEMINI_PROFILE.model;

export interface AiSettings {
  apiKey: string;
  modelId: string;
}

export const GEMINI_MODEL_PRESETS = [
  {
    id: 'gemini-4-hydrogen',
    label: '4 Hydrogen',
    desc: 'Default cepat & tajam',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: '3.5 Flash-Lite',
    desc: 'Paling hemat kuota',
  },
  {
    id: 'gemini-3.8-flash',
    label: '3.8 Flash',
    desc: 'Seimbang & stabil',
  },
  {
    id: 'gemini-4-neon',
    label: '4 Neon',
    desc: 'Reasoning HOTS kuat',
  },
  {
    id: 'gemini-4-carbon',
    label: '4 Carbon',
    desc: 'Reasoning tertinggi',
  },
] as const;

export const LEGACY_GEMINI_KEYS = ['gemini_api_key', 'gemini_model_id'];

export function normalizeModelId(raw: string): string {
  return raw.trim().replace(/^models\//i, '') || DEFAULT_GEMINI_PROFILE.model;
}

async function getGeminiProfile() {
  const config = await getAiConfig();
  const profile = config.profiles.find(p => p.id === DEFAULT_GEMINI_PROFILE.id)
    ?? config.profiles.find(p => p.protocol === 'gemini');
  return profile ?? saveAiProfile({ ...DEFAULT_GEMINI_PROFILE });
}

export async function getAiSettings(): Promise<AiSettings> {
  const profile = await getGeminiProfile();
  return { apiKey: profile.apiKey, modelId: profile.model };
}

export async function saveAiSettings(patch: Partial<AiSettings>): Promise<AiSettings> {
  const current = await getGeminiProfile();
  const profile = await saveAiProfile({
    ...current,
    apiKey: patch.apiKey === undefined ? current.apiKey : patch.apiKey.trim(),
    model: patch.modelId === undefined ? current.model : normalizeModelId(patch.modelId),
  });
  await setActiveAiProfile(profile.id);
  return { apiKey: profile.apiKey, modelId: profile.model };
}

export async function clearApiKey(): Promise<AiSettings> {
  return saveAiSettings({ apiKey: '' });
}

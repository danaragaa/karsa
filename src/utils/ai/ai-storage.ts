import { z } from 'zod';
import { db } from '../../db/database.ts';
import { DEFAULT_GEMINI_PROFILE } from './ai-presets.ts';
import type { AiProviderProfile } from './ai-types.ts';

const CONFIG_KEY = 'karsa.ai.profiles.v1';
const LEGACY_KEYS = ['gemini_api_key', 'gemini_model_id'];
const normalizeModelId = (model: string) => model.trim().replace(/^models\//i, '') || DEFAULT_GEMINI_PROFILE.model;
const profileSchema = z.object({
  id: z.string().min(1), name: z.string().min(1), protocol: z.enum(['openai-compat', 'gemini', 'anthropic']),
  baseUrl: z.string(), apiKey: z.string(), model: z.string(),
  customHeaders: z.record(z.string(), z.string()).optional(),
});
const configSchema = z.object({ profiles: z.array(profileSchema).min(1), activeProfileId: z.string() });
type AiConfig = z.infer<typeof configSchema>;

function readConfig(): AiConfig | null {
  const raw = localStorage.getItem(CONFIG_KEY);
  if (raw === null) return null;
  try {
    return configSchema.parse(JSON.parse(raw));
  } catch {
    throw new Error('Konfigurasi profil AI di perangkat tidak dapat dibaca.');
  }
}

function writeConfig(config: AiConfig) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  return config;
}

function migrate(dbKey?: string, dbModel?: string): AiConfig {
  const existing = readConfig();
  if (existing) return existing;
  const key = localStorage.getItem(LEGACY_KEYS[0])?.trim();
  const model = localStorage.getItem(LEGACY_KEYS[1])?.trim();
  const profile = {
    ...DEFAULT_GEMINI_PROFILE,
    apiKey: key || dbKey?.trim() || '',
    model: normalizeModelId(model || dbModel || ''),
  };
  const profiles = [profile];
  if (key && dbKey?.trim() && key !== dbKey.trim()) {
    profiles.push({ ...profile, id: 'google-gemini-indexeddb', name: 'Google Gemini (IndexedDB)',
      apiKey: dbKey.trim(), model: normalizeModelId(dbModel ?? '') });
  }
  const config = writeConfig({ profiles, activeProfileId: profile.id });
  for (const key of LEGACY_KEYS) localStorage.removeItem(key);
  return config;
}

export async function getAiConfig(): Promise<AiConfig> {
  const existing = readConfig();
  if (existing) return existing;
  if (typeof indexedDB === 'undefined') return migrate();
  return db.transaction('rw', db.settings, async () => {
    const [key, model] = await db.settings.bulkGet(LEGACY_KEYS);
    const config = migrate(key?.value, model?.value);
    await db.settings.bulkDelete(LEGACY_KEYS);
    return config;
  });
}

export async function getActiveAiProfile(): Promise<AiProviderProfile> {
  const { profiles, activeProfileId } = await getAiConfig();
  return profiles.find(p => p.id === activeProfileId) ?? profiles[0];
}

async function changeConfig(change: (config: AiConfig) => AiConfig) {
  await getAiConfig();
  const update = () => writeConfig(change(readConfig()!));
  const config = globalThis.navigator?.locks ? await navigator.locks.request(CONFIG_KEY, update) : update();
  globalThis.window?.dispatchEvent(new Event(CONFIG_KEY));
  return config;
}

export function subscribeAiConfig(refresh: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === CONFIG_KEY || event.key === null) refresh();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CONFIG_KEY, refresh);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CONFIG_KEY, refresh);
  };
}

export async function saveAiProfile(profile: AiProviderProfile) {
  const saved = profileSchema.parse(profile);
  await changeConfig(config => {
    const profiles = [...config.profiles];
    const index = profiles.findIndex(p => p.id === saved.id);
    if (index < 0) profiles.push(saved);
    else profiles[index] = saved;
    return { ...config, profiles };
  });
  return saved;
}

export function deleteAiProfile(id: string) {
  return changeConfig(config => {
    const profiles = config.profiles.filter(p => p.id !== id);
    if (!profiles.length) profiles.push({ ...DEFAULT_GEMINI_PROFILE });
    const activeProfileId = profiles.some(p => p.id === config.activeProfileId) ? config.activeProfileId : profiles[0].id;
    return { profiles, activeProfileId };
  });
}

export function setActiveAiProfile(id: string) {
  return changeConfig(config => {
    if (!config.profiles.some(p => p.id === id)) throw new Error('Profil AI tidak ditemukan.');
    return { ...config, activeProfileId: id };
  });
}

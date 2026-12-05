import { db } from './database';

export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';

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

export interface AiSettings {
  apiKey: string;
  modelId: string;
}

const KEY_API = 'gemini_api_key';
const KEY_MODEL = 'gemini_model_id';
const RETIRED_MODEL_RE = /^gemini-(?:2\.0|2\.5)(?:[-.]|$)/i;

export function normalizeModelId(raw: string): string {
  const cleaned = raw.trim().replace(/^models\//i, '');
  return cleaned || DEFAULT_GEMINI_MODEL;
}

export async function getAiSettings(): Promise<AiSettings> {
  const [keyRec, modelRec] = await db.settings.bulkGet([KEY_API, KEY_MODEL]);
  const storedModel = normalizeModelId(modelRec?.value ?? DEFAULT_GEMINI_MODEL);
  const needsMigration = RETIRED_MODEL_RE.test(storedModel);
  const modelId = needsMigration ? DEFAULT_GEMINI_MODEL : storedModel;

  if (needsMigration) {
    await db.settings.put({ key: KEY_MODEL, value: DEFAULT_GEMINI_MODEL });
  }

  return {
    apiKey: keyRec?.value.trim() ?? '',
    modelId,
  };
}

export async function saveAiSettings(patch: Partial<AiSettings>): Promise<AiSettings> {
  return db.transaction('rw', db.settings, async () => {
    const [keyRec, modelRec] = await db.settings.bulkGet([KEY_API, KEY_MODEL]);
    const nextKey =
      patch.apiKey !== undefined ? patch.apiKey.trim() : (keyRec?.value.trim() ?? '');
    const nextModel =
      patch.modelId !== undefined
        ? normalizeModelId(patch.modelId)
        : normalizeModelId(modelRec?.value ?? DEFAULT_GEMINI_MODEL);

    if (nextKey) {
      await db.settings.put({ key: KEY_API, value: nextKey });
    } else {
      await db.settings.delete(KEY_API);
    }
    await db.settings.put({ key: KEY_MODEL, value: nextModel });

    return { apiKey: nextKey, modelId: nextModel };
  });
}

export async function clearApiKey(): Promise<AiSettings> {
  return db.transaction('rw', db.settings, async () => {
    await db.settings.delete(KEY_API);
    const modelRec = await db.settings.get(KEY_MODEL);
    const stored = normalizeModelId(modelRec?.value ?? DEFAULT_GEMINI_MODEL);
    return {
      apiKey: '',
      modelId: RETIRED_MODEL_RE.test(stored) ? DEFAULT_GEMINI_MODEL : stored,
    };
  });
}

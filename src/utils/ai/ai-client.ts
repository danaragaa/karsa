import { generationRequest, generationText, modelListRequest, providerHeaders } from './ai-adapters.ts';
import { aiHttpRequest, providerUrl } from './ai-http.ts';
import { nextModelPage, parseProviderModels } from './ai-models.ts';
import { AiError, asAiError, type AiModelInfo, type AiProviderProfile, type AiTextOptions } from './ai-types.ts';

export interface AiModelList {
  models: AiModelInfo[];
  manualInput: boolean;
  error?: AiError;
}

export async function fetchProviderModels(profile: AiProviderProfile): Promise<AiModelList> {
  const models = new Map<string, AiModelInfo>();
  const seen = new Set<string>();
  let cursor = '';
  let error: AiError | undefined;
  try {
    do {
      seen.add(cursor);
      const req = modelListRequest(profile, cursor);
      const data = await aiHttpRequest({ ...req, method: 'GET', timeoutMs: 15_000 });
      for (const model of parseProviderModels(profile.protocol, data)) models.set(model.id, model);
      cursor = nextModelPage(profile.protocol, data);
    } while (cursor && !seen.has(cursor));
  } catch (cause) {
    error = asAiError(cause);
  }
  const list = [...models.values()].sort((a, b) => a.label.localeCompare(b.label) || a.id.localeCompare(b.id));
  return { models: list, manualInput: !list.length || Boolean(error), error };
}

export async function generateAiText(profile: AiProviderProfile, options: AiTextOptions): Promise<string> {
  const { path, body } = generationRequest(profile, options);
  const data = await aiHttpRequest({
    url: providerUrl(profile.baseUrl, path).href, method: 'POST', headers: providerHeaders(profile, true),
    body, timeoutMs: options.timeoutMs, signal: options.signal,
  });
  return generationText(profile.protocol, data);
}

export async function testProviderConnection(profile: AiProviderProfile): Promise<void> {
  if (profile.protocol === 'openai-compat') {
    const { models, error } = await fetchProviderModels(profile);
    if (error) throw error;
    if (!models.some(m => m.id === profile.model)) {
      throw new AiError('MODEL_NOT_FOUND', 'Daftar model provider tidak memuat ID ini. Periksa ID model manual.');
    }
    return;
  }
  const model = profile.protocol === 'gemini' ? profile.model.replace(/^models\//, '') : profile.model;
  await aiHttpRequest({
    url: providerUrl(profile.baseUrl, 'models/' + encodeURIComponent(model)).href,
    headers: providerHeaders(profile), method: 'GET', timeoutMs: 15_000,
  });
}

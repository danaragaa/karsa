import type { AiModelInfo, AiProtocol } from './ai-types.ts';

export function record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? value as Record<string, unknown> : {};
}

const stringValue = (value: unknown) => typeof value === 'string' ? value.trim() : '';
const nonChat = /(?:^|[-/_. ])(?:embeddings?|embed|whisper|tts|dall-e|moderation|rerank(?:er)?)(?:$|[-/_. ])/i;

export function parseProviderModels(protocol: AiProtocol, payload: unknown): AiModelInfo[] {
  const root = record(payload);
  const rows = Array.isArray(payload) ? payload : root.data ?? root.models;
  if (!Array.isArray(rows)) return [];
  const models = new Map<string, AiModelInfo>();
  for (const row of rows) {
    const entry = record(row);
    let id = stringValue(entry.id) || stringValue(entry.name) || stringValue(row);
    if (!id) continue;
    if (protocol === 'gemini') {
      if (!Array.isArray(entry.supportedGenerationMethods) || !entry.supportedGenerationMethods.includes('generateContent')) continue;
      id = id.replace(/^models\//, '');
    }
    const label = stringValue(entry.displayName ?? entry.display_name) || stringValue(entry.id && entry.name) || id;
    if (protocol === 'openai-compat' && (nonChat.test(id) || nonChat.test(label) || nonChat.test(stringValue(entry.type)))) continue;
    const limit = entry.context_length ?? entry.inputTokenLimit ?? entry.max_input_tokens;
    const info: AiModelInfo = { id, label };
    if (typeof limit === 'number' && Number.isFinite(limit) && limit > 0) info.contextLength = limit;
    models.set(id, info);
  }
  return [...models.values()].sort((a, b) => a.label.localeCompare(b.label) || a.id.localeCompare(b.id));
}

export function nextModelPage(protocol: AiProtocol, payload: unknown): string {
  const root = record(payload);
  if (protocol === 'gemini') return stringValue(root.nextPageToken);
  return protocol === 'anthropic' && root.has_more === true ? stringValue(root.last_id) : '';
}

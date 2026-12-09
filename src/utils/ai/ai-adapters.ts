import { providerUrl } from './ai-http.ts';
import { record } from './ai-models.ts';
import { AiError, type AiProtocol, type AiProviderProfile, type AiTextOptions } from './ai-types.ts';

export function providerHeaders(profile: AiProviderProfile, json = false) {
  const headers = new Headers();
  if (json) headers.set('Content-Type', 'application/json');
  const key = profile.apiKey.trim();
  if (profile.protocol === 'anthropic') {
    if (key) headers.set('x-api-key', key);
    headers.set('anthropic-version', '2023-06-01');
    headers.set('anthropic-dangerous-direct-browser-access', 'true');
  } else if (key && profile.protocol === 'gemini') {
    headers.set('x-goog-api-key', key);
  } else if (key) {
    headers.set('Authorization', `Bearer ${key}`);
  }
  for (const [name, value] of Object.entries(profile.customHeaders ?? {})) headers.set(name, value);
  const result: Record<string, string> = {};
  headers.forEach((value, name) => { result[name] = value; });
  return result;
}

export function modelListRequest(profile: AiProviderProfile, cursor: string) {
  const url = providerUrl(profile.baseUrl, 'models');
  const headers = providerHeaders(profile);
  if (profile.protocol === 'gemini') {
    if (headers['x-goog-api-key']) url.searchParams.set('key', headers['x-goog-api-key']);
    delete headers['x-goog-api-key'];
    if (cursor) url.searchParams.set('pageToken', cursor);
  } else if (cursor && profile.protocol === 'anthropic') {
    url.searchParams.set('after_id', cursor);
  }
  return { url: url.href, headers };
}

export function generationRequest(profile: AiProviderProfile, options: AiTextOptions) {
  const { userPrompt, images = [], pdf, temperature, jsonMode, geminiFileUri } = options;
  const model = profile.model.trim();
  if (!model) throw new AiError('MODEL_NOT_FOUND', 'Isi ID model di Pengaturan AI.');
  if (geminiFileUri && profile.protocol !== 'gemini') {
    throw new AiError('YOUTUBE_UNSUPPORTED', 'Sumber YouTube langsung memerlukan Gemini. Gunakan transkrip atau Salin Prompt.');
  }
  const text = { type: 'text', text: userPrompt };
  let system = options.systemPrompt;
  if (jsonMode && profile.protocol !== 'gemini') {
    system = [system, 'Kembalikan satu objek JSON valid tanpa Markdown.'].filter(Boolean).join('\n');
  }
  if (profile.protocol === 'gemini') {
    const media = [...images];
    if (pdf) media.push({ mimeType: 'application/pdf', data: pdf.data });
    const parts = [
      ...(geminiFileUri ? [{ file_data: { file_uri: geminiFileUri } }] : []),
      ...media.map(i => ({ inline_data: { mime_type: i.mimeType, data: i.data } })),
      { text: userPrompt },
    ];
    return {
      path: `models/${encodeURIComponent(model.replace(/^models\//, ''))}:generateContent`,
      body: {
        systemInstruction: system ? { parts: [{ text: system }] } : undefined,
        contents: [{ role: 'user', parts }],
        generationConfig: { temperature, responseMimeType: jsonMode ? 'application/json' : undefined },
      },
    };
  }
  if (profile.protocol === 'anthropic') {
    const content = [
      ...images.map(i => ({ type: 'image', source: { type: 'base64', media_type: i.mimeType, data: i.data } })),
      ...(pdf ? [{ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdf.data } }] : []),
      text,
    ];
    return { path: 'messages', body: { model, system, messages: [{ role: 'user', content }], max_tokens: 4096, temperature } };
  }
  const media = [
    ...images.map(i => ({ type: 'image_url', image_url: { url: `data:${i.mimeType};base64,${i.data}` } })),
    ...(pdf ? [{ type: 'file', file: { filename: pdf.name, file_data: `data:application/pdf;base64,${pdf.data}` } }] : []),
  ];
  const messages = [
    ...(system ? [{ role: 'system', content: system }] : []),
    { role: 'user', content: media.length ? [...media, text] : userPrompt },
  ];
  return {
    path: 'chat/completions',
    body: { model, messages, temperature, response_format: jsonMode ? { type: 'json_object' } : undefined },
  };
}

function textParts(parts: unknown): string {
  if (!Array.isArray(parts)) return '';
  return parts.map(record)
    .filter(p => !p.thought && (p.type === undefined || p.type === 'text') && typeof p.text === 'string')
    .map(p => p.text).join('');
}

export function stripThink(text: string): string {
  return text.replace(/<think\b[^>]*>[\s\S]*?(?:<\/think\s*>|$)/gi, '').trim();
}

export function generationText(protocol: AiProtocol, payload: unknown) {
  const root = record(payload);
  let text: string;
  let stop: unknown;
  if (protocol === 'gemini') {
    const candidate = record(Array.isArray(root.candidates) && root.candidates[0]);
    text = textParts(record(candidate.content).parts);
    stop = candidate.finishReason ?? record(root.promptFeedback).blockReason;
  } else if (protocol === 'anthropic') {
    text = textParts(root.content);
    stop = root.stop_reason;
  } else {
    const choice = record(Array.isArray(root.choices) && root.choices[0]);
    const content = record(choice.message).content;
    text = typeof content === 'string' ? content : textParts(content);
    stop = choice.finish_reason;
  }
  if (stop === 'MAX_TOKENS' || stop === 'max_tokens' || stop === 'length') {
    throw new AiError('MAX_TOKENS', 'Output terpotong karena batas token tercapai. Coba kurangi jumlah soal.');
  }
  const result = stripThink(text);
  if (!result) throw new AiError('API_ERROR', typeof stop === 'string'
    ? `Provider tidak mengembalikan teks (${stop}).` : 'Provider mengembalikan respons kosong.');
  return result;
}

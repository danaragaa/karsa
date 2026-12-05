import {
  buildGeminiRepairPrompt,
  mapGeminiHttpError,
  normalizeYoutubeUrl,
  validateSourceBeforeApi,
  type GeminiAttachment,
  type GeminiFailure,
  type GeminiGenerateOutcome,
  type GeminiStage,
} from './gemini-helpers.ts';
import { extractJsonFromAiOutput } from './json-extractor.ts';
import type { GeneratorConfig } from './snbt-blueprint.ts';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const MAIN_TIMEOUT_MS = 120_000;
const REPAIR_TIMEOUT_MS = 60_000;
const TEST_TIMEOUT_MS = 15_000;

type GeminiPart =
  | { text: string }
  | { file_data: { file_uri: string } }
  | { inline_data: { mime_type: string; data: string } };

interface GeminiApiResponse {
  candidates?: {
    finishReason?: string;
    content?: { parts?: { text?: string; thought?: boolean }[] };
  }[];
  promptFeedback?: { blockReason?: string };
}

export interface GenerateWithGeminiParams {
  apiKey: string;
  modelId: string;
  config: GeneratorConfig;
  prompt: string;
  attachment: GeminiAttachment | null;
  signal?: AbortSignal;
  onStage?: (stage: GeminiStage) => void;
}

const cleanModel = (id: string) => id.trim().replace(/^models\//i, '') || 'gemini-4-hydrogen';

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  externalSignal?: AbortSignal,
): Promise<
  | { ok: true; response: Response }
  | { ok: false; code: 'ABORTED' | 'TIMEOUT' | 'NETWORK_ERROR'; message: string }
> {
  if (externalSignal?.aborted) {
    return { ok: false, code: 'ABORTED', message: 'Proses pembuatan soal dibatalkan.' };
  }
  const controller = new AbortController();
  let timedOut = false;
  const timerId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    return { ok: true, response: await fetch(url, { ...init, signal: controller.signal }) };
  } catch {
    if (externalSignal?.aborted) {
      return { ok: false, code: 'ABORTED', message: 'Proses pembuatan soal dibatalkan.' };
    }
    if (timedOut) {
      return {
        ok: false,
        code: 'TIMEOUT',
        message: 'Waktu tunggu Gemini habis — coba kurangi jumlah soal atau lanjut lewat Mode Gratis.',
      };
    }
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Tidak dapat terhubung ke server Gemini. Periksa koneksi internet perangkatmu.',
    };
  } finally {
    clearTimeout(timerId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

async function callGenerateContent(
  apiKey: string,
  modelId: string,
  parts: GeminiPart[],
  temperature: number,
  timeoutMs: number,
  sourceType: GeneratorConfig['sourceType'],
  signal?: AbortSignal,
): Promise<{ ok: true; text: string } | GeminiFailure> {
  const url = `${GEMINI_API_BASE}/${encodeURIComponent(cleanModel(modelId))}:generateContent`;
  const req = await fetchWithTimeout(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey.trim() },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: { responseMimeType: 'application/json', temperature },
      }),
    },
    timeoutMs,
    signal,
  );
  if (!req.ok) {
    return { ok: false, code: req.code, message: req.message, canFallbackToManual: req.code !== 'ABORTED' };
  }

  const rawBody = await req.response.text();
  if (!req.response.ok) return mapGeminiHttpError(req.response.status, rawBody, sourceType);

  let data: GeminiApiResponse;
  try {
    data = JSON.parse(rawBody) as GeminiApiResponse;
  } catch {
    return { ok: false, code: 'API_ERROR', message: 'Respons server Gemini tidak dapat dibaca.', canFallbackToManual: true };
  }

  const candidate = data.candidates?.[0];
  if (candidate?.finishReason === 'MAX_TOKENS') {
    return {
      ok: false,
      code: 'MAX_TOKENS',
      message:
        'Output terpotong karena batas token tercapai — coba kurangi jumlah soal ke 5–10 soal, atau lanjut lewat Mode Gratis.',
      canFallbackToManual: true,
    };
  }

  const text = (candidate?.content?.parts ?? [])
    .filter((part) => !part.thought && typeof part.text === 'string')
    .map((part) => part.text ?? '')
    .join('')
    .trim();

  if (!text) {
    const reason = data.promptFeedback?.blockReason ?? candidate?.finishReason;
    return {
      ok: false,
      code: 'API_ERROR',
      message: reason ? `Gemini tidak mengembalikan teks soal (${reason}).` : 'Gemini mengembalikan respons kosong.',
      canFallbackToManual: true,
    };
  }
  return { ok: true, text };
}

export async function testGeminiConnection(
  apiKey: string,
  modelId: string,
): Promise<{ ok: true; modelId: string } | { ok: false; message: string }> {
  const key = apiKey.trim();
  const model = cleanModel(modelId);
  if (!key) return { ok: false, message: 'Masukkan Gemini API Key terlebih dahulu.' };

  const req = await fetchWithTimeout(
    `${GEMINI_API_BASE}/${encodeURIComponent(model)}`,
    { method: 'GET', headers: { 'x-goog-api-key': key } },
    TEST_TIMEOUT_MS,
  );
  if (!req.ok) return { ok: false, message: req.message };
  if (!req.response.ok) {
    return { ok: false, message: mapGeminiHttpError(req.response.status, await req.response.text(), 'topic').message };
  }
  return { ok: true, modelId: model };
}

export async function generatePackageWithGemini({
  apiKey,
  modelId,
  config,
  prompt,
  attachment,
  signal,
  onStage,
}: GenerateWithGeminiParams): Promise<GeminiGenerateOutcome> {
  if (!apiKey.trim()) {
    return {
      ok: false,
      code: 'INVALID_KEY',
      message: 'API Key Gemini belum diatur. Masukkan API Key di Pengaturan AI.',
      canFallbackToManual: false,
    };
  }
  const sourceError = validateSourceBeforeApi(config, attachment);
  if (sourceError) return sourceError;

  const parts: GeminiPart[] = [];
  if (config.sourceType === 'youtube_url') {
    const cleanUri = normalizeYoutubeUrl(config.youtubeUrl);
    if (cleanUri) parts.push({ file_data: { file_uri: cleanUri } });
  } else if (config.sourceType === 'file' && attachment) {
    parts.push({ inline_data: { mime_type: attachment.mimeType, data: attachment.base64Data } });
  }
  parts.push({ text: prompt });

  onStage?.('generating');
  const firstCall = await callGenerateContent(
    apiKey, modelId, parts, 0.7, MAIN_TIMEOUT_MS, config.sourceType, signal,
  );
  if (!firstCall.ok) return firstCall;

  onStage?.('validating');
  const firstParsed = extractJsonFromAiOutput(firstCall.text);
  if (firstParsed.ok) return { ok: true, data: firstParsed, repaired: false };

  onStage?.('repairing');
  const repairCall = await callGenerateContent(
    apiKey,
    modelId,
    [{ text: buildGeminiRepairPrompt(firstCall.text, firstParsed.errors) }],
    0.2,
    REPAIR_TIMEOUT_MS,
    'text',
    signal,
  );
  if (!repairCall.ok) return repairCall;

  const repairedParsed = extractJsonFromAiOutput(repairCall.text);
  if (repairedParsed.ok) return { ok: true, data: repairedParsed, repaired: true };

  return {
    ok: false,
    code: 'SCHEMA_INVALID',
    message: `Format JSON dari Gemini masih belum sesuai setelah perbaikan otomatis (${repairedParsed.errors[0]?.message ?? 'skema tidak valid'}).`,
    canFallbackToManual: true,
    rawOutput: repairCall.text,
  };
}

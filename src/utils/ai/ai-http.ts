import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { AiError } from './ai-types.ts';

interface AiHttpOptions {
  url: string;
  method: 'GET' | 'POST';
  headers?: Record<string, string>;
  body?: object;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export const AI_HTTP_DEFAULT_TIMEOUT_MS = 90_000;

export function normalizeBaseUrl(raw: string): string {
  try {
    const url = new URL(raw.trim());
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.hash) {
      throw new Error();
    }
    return url.origin + url.pathname.replace(/\/+$/, '') + url.search;
  } catch {
    throw new AiError('API_ERROR', 'Alamat dasar provider harus berupa URL HTTP atau HTTPS yang valid.');
  }
}

export function providerUrl(baseUrl: string, path: string) {
  const url = new URL(normalizeBaseUrl(baseUrl));
  url.pathname = url.pathname.replace(/\/+$/, '') + '/' + path;
  return url;
}

function httpError(status: number, data: unknown) {
  const detail = typeof data === 'string' ? data : JSON.stringify(data) ?? '';
  if (status === 408) return new AiError('TIMEOUT', 'Provider AI terlalu lama merespons (HTTP 408). Coba lagi.', status);
  if (status === 429 || /resource_exhausted/i.test(detail)) {
    return new AiError('QUOTA_EXCEEDED', 'Batas permintaan atau kuota API tercapai. Coba lagi nanti.', status);
  }
  if ([400, 403].includes(status) && /youtube|file_uri|inaccessible video/i.test(detail)) {
    return new AiError('YOUTUBE_UNSUPPORTED', 'API tidak dapat membaca video YouTube ini. Gunakan video publik atau Salin Prompt.', status);
  }
  if ([401, 403].includes(status) || /api_key_invalid|api key not valid/i.test(detail)) {
    return new AiError('INVALID_KEY', 'API key salah atau akses ditolak. Periksa key dan izin provider.', status);
  }
  if (status === 404) {
    return new AiError('MODEL_NOT_FOUND', 'Endpoint atau model tidak ditemukan (404). Periksa URL dan ID model.', status);
  }
  if (status === 500) {
    return new AiError('API_ERROR', `Provider AI gagal (HTTP 500). ${detail.slice(0, 600)}`, status);
  }
  return new AiError('API_ERROR', `Permintaan ke provider AI gagal (HTTP ${status}).`, status);
}

const timeoutError = () => new AiError('TIMEOUT', 'Waktu tunggu provider AI habis. Coba ulangi permintaan.');
const abortError = () => new AiError('ABORTED', 'Permintaan AI dibatalkan.');

export async function aiHttpRequest({
  url, method, headers, body, timeoutMs = AI_HTTP_DEFAULT_TIMEOUT_MS, signal,
}: AiHttpOptions): Promise<unknown> {
  if (signal?.aborted) throw abortError();
  const native = Capacitor.isNativePlatform();
  const controller = new AbortController();
  const onAbort = () => controller.abort(abortError());
  signal?.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => controller.abort(timeoutError()), timeoutMs);
  const stopped = new Promise<never>((_, reject) => {
    controller.signal.addEventListener('abort', () => reject(controller.signal.reason), { once: true });
  });
  async function request() {
    if (native) {
      return CapacitorHttp.request({
        url, method, headers, data: body, responseType: 'text',
        connectTimeout: timeoutMs, readTimeout: timeoutMs, disableRedirects: true,
      });
    }
    const response = await fetch(url, {
      method, headers, body: JSON.stringify(body), signal: controller.signal, redirect: 'error',
    });
    return { status: response.status, data: await response.text() };
  }

  try {
    const { status, data } = await Promise.race([request(), stopped]);
    if (!status) throw new Error();
    if (status < 200 || status >= 300) throw httpError(status, data);
    if (typeof data !== 'string') return data;
    try {
      return JSON.parse(data);
    } catch {
      throw new AiError('API_ERROR', 'Respons provider bukan JSON yang dapat dibaca. Periksa URL endpoint.', status);
    }
  } catch (error) {
    if (controller.signal.aborted) throw controller.signal.reason;
    if (error instanceof AiError) throw error;
    if (native && /timeout|timed out/i.test(String(error))) throw timeoutError();
    throw new AiError('NETWORK_ERROR', native
      ? 'Tidak dapat menjangkau provider AI. Periksa koneksi dan alamat server.'
      : 'Tidak dapat menjangkau provider AI. Periksa koneksi, alamat server, dan izin CORS untuk browser.');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

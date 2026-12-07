import type { ExtractedPackageResult } from './json-extractor.ts';
import type { ValidationIssue } from './package-validator.ts';
import type { GeneratorConfig, GeneratorSourceType } from './snbt-blueprint.ts';

export interface GeminiAttachment {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  base64Data: string;
}

export type GeminiStage = 'generating' | 'validating' | 'repairing';

export type GeminiErrorCode =
  | 'INVALID_SOURCE'
  | 'INVALID_KEY'
  | 'QUOTA_EXCEEDED'
  | 'MODEL_NOT_FOUND'
  | 'YOUTUBE_UNSUPPORTED'
  | 'MAX_TOKENS'
  | 'TIMEOUT'
  | 'ABORTED'
  | 'NETWORK_ERROR'
  | 'SCHEMA_INVALID'
  | 'API_ERROR';

export interface GeminiFailure {
  ok: false;
  code: GeminiErrorCode;
  message: string;
  canFallbackToManual: boolean;
  rawOutput?: string;
}

export type GeminiGenerateOutcome =
  | {
      ok: true;
      data: Extract<ExtractedPackageResult, { ok: true }>;
      repaired: boolean;
    }
  | GeminiFailure;

const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;

export function normalizeYoutubeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    parsed = new URL(withProtocol);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
  let videoId: string | null = null;

  if (host === 'youtu.be') {
    videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
    if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v');
    } else {
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === 'shorts' || segments[0] === 'embed' || segments[0] === 'live')
      ) {
        videoId = segments[1];
      }
    }
  }

  if (!videoId || !VIDEO_ID_RE.test(videoId)) return null;
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function validateSourceBeforeApi(
  config: GeneratorConfig,
  attachment: GeminiAttachment | null,
): GeminiFailure | null {
  if (config.sourceType === 'youtube_url' && !normalizeYoutubeUrl(config.youtubeUrl)) {
    return {
      ok: false,
      code: 'INVALID_SOURCE',
      message:
        'URL YouTube belum valid — gunakan tautan video publik (contoh: youtube.com/watch?v=... atau youtu.be/...).',
      canFallbackToManual: false,
    };
  }
  if (config.sourceType === 'file' && !attachment?.base64Data) {
    return {
      ok: false,
      code: 'INVALID_SOURCE',
      message: 'Pilih file PDF atau foto catatan terlebih dahulu sebelum membuat soal otomatis.',
      canFallbackToManual: false,
    };
  }
  if (config.sourceType === 'text' && !config.sourceText.trim()) {
    return {
      ok: false,
      code: 'INVALID_SOURCE',
      message: 'Isi atau tempel teks materi terlebih dahulu sebelum membuat soal otomatis.',
      canFallbackToManual: false,
    };
  }
  return null;
}

export function mapGeminiHttpError(
  status: number,
  rawBody: string,
  sourceType: GeneratorSourceType,
): GeminiFailure {
  let apiMessage = '';
  let apiStatus = '';
  try {
    const parsed = JSON.parse(rawBody) as {
      error?: { message?: string; status?: string };
    };
    apiMessage = parsed.error?.message ?? '';
    apiStatus = parsed.error?.status ?? '';
  } catch {
    apiMessage = rawBody.slice(0, 180);
  }

  const combined = `${apiStatus} ${apiMessage}`.toLowerCase();

  if (status === 429 || combined.includes('resource_exhausted') || combined.includes('quota')) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      message:
        'Kuota gratis Gemini API sedang habis atau terkena batas kecepatan (429). Kamu bisa lanjut gratis lewat Salin Prompt.',
      canFallbackToManual: true,
    };
  }

  if (
    status === 401 ||
    combined.includes('api_key_invalid') ||
    combined.includes('api key not valid') ||
    (status === 403 && !combined.includes('youtube') && !combined.includes('video'))
  ) {
    return {
      ok: false,
      code: 'INVALID_KEY',
      message: 'API Key Gemini tidak valid atau tidak memiliki izin. Periksa kembali di Pengaturan AI.',
      canFallbackToManual: false,
    };
  }

  if (status === 404 || combined.includes('not_found')) {
    return {
      ok: false,
      code: 'MODEL_NOT_FOUND',
      message:
        'Model Gemini tidak ditemukan (404). Pilih preset model lain atau perbaiki Custom Model ID di Pengaturan AI.',
      canFallbackToManual: false,
    };
  }

  if (
    sourceType === 'youtube_url' &&
    (status === 400 || status === 403) &&
    (combined.includes('youtube') ||
      combined.includes('video') ||
      combined.includes('file_uri') ||
      combined.includes('inaccessible'))
  ) {
    return {
      ok: false,
      code: 'YOUTUBE_UNSUPPORTED',
      message:
        'Video YouTube ini tidak bisa diakses langsung oleh API (mungkin privat/terbatas). Salin prompt & lanjutkan lewat Mode Gratis.',
      canFallbackToManual: true,
    };
  }

  return {
    ok: false,
    code: 'API_ERROR',
    message: apiMessage
      ? `Permintaan Gemini gagal (${status}): ${apiMessage}`
      : `Permintaan Gemini gagal dengan status HTTP ${status}.`,
    canFallbackToManual: true,
  };
}

export function buildGeminiRepairPrompt(rawOutput: string, errors: ValidationIssue[]): string {
  const issueList = errors
    .slice(0, 12)
    .map((err) => `- ${err.path}: ${err.message}`)
    .join('\n');
  return [
    'Perbaiki JSON paket soal SNBT berikut agar 100% lolos validasi skema tanpa mengubah substansi soal.',
    'Daftar kesalahan validasi:',
    issueList,
    '',
    'Aturan wajib: kembalikan HANYA 1 objek JSON valid, pastikan setiap pilihan ganda punya 5 opsi unik A-E (atau tepat 4 opsi saling eksklusif A-D khusus soal Perbandingan Kuantitas P vs Q) dengan correctKey sesuai opsi tersedia, semua LaTeX di-escape ganda (\\\\frac, \\\\implies), dan tanpa backtick Markdown.',
    'Khusus error passageId / bacaan hilang atau terlalu singkat: WAJIB tulis teks wacana utuh lengkap (minimal 1-3 paragraf, bukan placeholder) ke dalam array "passages" lalu tautkan field camelCase "passageId" pada setiap soal yang merujuk paragraf, teks, tabel, atau kalimat bernomor.',
    '',
    'JSON sebelumnya:',
    rawOutput,
  ].join('\n');
}

export async function copyTextWithFallback(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback for restricted Android WebView clipboard.
    }
  }
  const helper = document.createElement('textarea');
  helper.value = text;
  helper.setAttribute('readonly', '');
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(helper);
  return ok;
}

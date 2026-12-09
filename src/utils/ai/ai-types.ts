export type AiProtocol = 'openai-compat' | 'gemini' | 'anthropic';

export interface AiProviderProfile {
  id: string;
  name: string;
  protocol: AiProtocol;
  baseUrl: string;
  apiKey: string;
  model: string;
  customHeaders?: Record<string, string>;
}

export interface AiModelInfo {
  id: string;
  label: string;
  contextLength?: number;
}

export interface AiTextOptions {
  systemPrompt?: string;
  userPrompt: string;
  images?: { mimeType: string; data: string }[];
  pdf?: { name: string; data: string };
  geminiFileUri?: string;
  jsonMode?: boolean;
  temperature?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export type AiErrorCode = 'INVALID_KEY' | 'MODEL_NOT_FOUND' | 'QUOTA_EXCEEDED' | 'TIMEOUT'
  | 'ABORTED' | 'NETWORK_ERROR' | 'API_ERROR' | 'MAX_TOKENS' | 'YOUTUBE_UNSUPPORTED' | 'INVALID_SOURCE';

export class AiError extends Error {
  readonly code: AiErrorCode;
  readonly status?: number;

  constructor(code: AiErrorCode, message: string, status?: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export function asAiError(error: unknown): AiError {
  return error instanceof AiError ? error : new AiError('API_ERROR', 'Permintaan AI gagal diproses.');
}

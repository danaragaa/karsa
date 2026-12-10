import { useCallback, useEffect, useRef, useState } from 'react';
import { generateAiPackage } from '../utils/gemini-client';
import { asAiError, type AiProviderProfile } from '../utils/ai/ai-types';
import type { GeminiAttachment, GeminiFailure, GeminiGenerateOutcome, GeminiStage } from '../utils/gemini-helpers';
import type { GeneratorConfig } from '../utils/snbt-blueprint';

export interface GenerateRequest {
  profile: AiProviderProfile;
  config: GeneratorConfig;
  prompt: string;
  attachment: GeminiAttachment | null;
}

const CANCELED_NOTE = 'Permintaan dibatalkan. Jika server masih memproses di latar, hasilnya tidak akan disimpan.';

export function useAiGeneration(onResult: (outcome: GeminiGenerateOutcome) => void) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [stage, setStage] = useState<GeminiStage | null>(null);
  const [apiError, setApiError] = useState<GeminiFailure | null>(null);
  const [apiSuccessNote, setApiSuccessNote] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const lastRequestRef = useRef<GenerateRequest | null>(null);

  useEffect(() => () => {
    requestIdRef.current += 1;
    abortRef.current?.abort();
  }, []);

  const run = useCallback(async (request: GenerateRequest) => {
    const requestId = ++requestIdRef.current;
    lastRequestRef.current = request;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsGenerating(true);
    setStage('generating');
    setApiError(null);
    setApiSuccessNote(null);
    try {
      const outcome = await generateAiPackage({
        ...request,
        signal: controller.signal,
        onStage: (next) => {
          if (requestIdRef.current === requestId) setStage(next);
        },
      });
      if (requestIdRef.current !== requestId) return;
      onResult(outcome);
      if (outcome.ok) {
        setApiSuccessNote(outcome.repaired
          ? 'Paket soal siap (format JSON diperbaiki otomatis).'
          : 'Paket soal berhasil dibuat! Ketuk Simpan & Latihan di bawah.');
      } else {
        setApiError(outcome);
      }
    } catch (cause) {
      if (requestIdRef.current !== requestId) return;
      const error = asAiError(cause);
      setApiError({
        ok: false,
        code: error.code,
        message: error.message,
        canFallbackToManual: !['INVALID_KEY', 'MODEL_NOT_FOUND', 'ABORTED'].includes(error.code),
      });
    } finally {
      if (requestIdRef.current === requestId) {
        if (abortRef.current === controller) abortRef.current = null;
        setIsGenerating(false);
        setStage(null);
      }
    }
  }, [onResult]);

  const retry = useCallback(() => {
    if (lastRequestRef.current) void run(lastRequestRef.current);
  }, [run]);

  const cancel = useCallback(() => {
    requestIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    setIsGenerating(false);
    setStage(null);
    setApiError(null);
    setApiSuccessNote(CANCELED_NOTE);
  }, []);

  return { isGenerating, stage, apiError, apiSuccessNote, run, retry, cancel };
}

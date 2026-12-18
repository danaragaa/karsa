import { generateAiText } from './ai/ai-client.ts';
import { asAiError, type AiProviderProfile, type AiTextOptions } from './ai/ai-types.ts';
import {
  buildGeminiRepairPrompt,
  normalizeYoutubeUrl,
  validateSourceBeforeApi,
  type GeminiAttachment,
  type GeminiGenerateOutcome,
  type GeminiStage,
} from './gemini-helpers.ts';
import { formatValidationIssueHuman } from './package-normalizer.ts';
import type { GeneratorConfig } from './snbt-blueprint.ts';
import { smartImportPackage } from './smart-package-import.ts';

interface GeneratePackageParams {
  profile: AiProviderProfile;
  config: GeneratorConfig;
  prompt: string;
  attachment: GeminiAttachment | null;
  signal?: AbortSignal;
  onStage?: (stage: GeminiStage) => void;
}

export async function generateAiPackage({
  profile, config, prompt, attachment, signal, onStage,
}: GeneratePackageParams): Promise<GeminiGenerateOutcome> {
  const sourceError = validateSourceBeforeApi(config, attachment);
  if (sourceError) return sourceError;

  const options: AiTextOptions = { userPrompt: prompt, jsonMode: true, temperature: 0.7, timeoutMs: 120_000, signal };
  if (config.sourceType === 'youtube_url') options.geminiFileUri = normalizeYoutubeUrl(config.youtubeUrl)!;
  if (config.sourceType === 'file' && attachment) {
    if (attachment.mimeType === 'application/pdf') {
      options.pdf = { name: attachment.fileName, data: attachment.base64Data };
    } else {
      options.images = [{ mimeType: attachment.mimeType, data: attachment.base64Data }];
    }
  }
  try {
    onStage?.('generating');
    const first = await generateAiText(profile, options);
    onStage?.('validating');
    const parsed = smartImportPackage(first);
    if (parsed.ok) return { ok: true, data: parsed, repaired: false };

    onStage?.('repairing');
    const repaired = await generateAiText(profile, {
      userPrompt: buildGeminiRepairPrompt(first, parsed.errors), jsonMode: true, temperature: 0.2, timeoutMs: 60_000, signal,
    });
    const final = smartImportPackage(repaired);
    if (final.ok) return { ok: true, data: final, repaired: true };
    const firstHumanError = final.errors[0] ? formatValidationIssueHuman(final.errors[0]) : 'skema tidak valid';
    return {
      ok: false, code: 'SCHEMA_INVALID', canFallbackToManual: true, rawOutput: repaired,
      message: `Format JSON masih belum sesuai setelah perbaikan otomatis (${firstHumanError}).`,
    };
  } catch (cause) {
    const { code, message } = asAiError(cause);
    return { ok: false, code, message, canFallbackToManual: !['INVALID_KEY', 'MODEL_NOT_FOUND', 'ABORTED'].includes(code) };
  }
}

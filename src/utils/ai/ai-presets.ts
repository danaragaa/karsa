import type { AiProtocol, AiProviderProfile } from './ai-types.ts';

function preset(name: string, protocol: AiProtocol, baseUrl: string) {
  return { name, protocol, baseUrl };
}

const google = preset('Google Gemini', 'gemini', 'https://generativelanguage.googleapis.com/v1beta');

export const AI_PRESETS = [
  google,
  preset('OpenAI', 'openai-compat', 'https://api.openai.com/v1'),
  preset('Anthropic Claude', 'anthropic', 'https://api.anthropic.com/v1'),
  preset('OpenRouter', 'openai-compat', 'https://openrouter.ai/api/v1'),
  preset('Groq', 'openai-compat', 'https://api.groq.com/openai/v1'),
  preset('DeepSeek', 'openai-compat', 'https://api.deepseek.com/v1'),
  preset('Mistral', 'openai-compat', 'https://api.mistral.ai/v1'),
  preset('xAI Grok', 'openai-compat', 'https://api.x.ai/v1'),
  preset('Together', 'openai-compat', 'https://api.together.ai/v1'),
  preset('Fireworks', 'openai-compat', 'https://api.fireworks.ai/inference/v1'),
  preset('Cerebras', 'openai-compat', 'https://api.cerebras.ai/v1'),
  preset('Custom OpenAI-Compatible', 'openai-compat', ''),
  preset('Custom Anthropic', 'anthropic', ''),
  preset('Custom Gemini', 'gemini', ''),
];

export const DEFAULT_GEMINI_PROFILE: AiProviderProfile = {
  ...google, id: 'google-gemini', apiKey: '', model: 'gemini-4-hydrogen',
};

export function hasProviderAccess(profile: AiProviderProfile): boolean {
  if (profile.apiKey.trim() || Object.keys(profile.customHeaders ?? {}).length) return true;
  const base = profile.baseUrl.trim().replace(/\/+$/, '');
  return Boolean(base) && !AI_PRESETS.some(p => p.baseUrl === base);
}

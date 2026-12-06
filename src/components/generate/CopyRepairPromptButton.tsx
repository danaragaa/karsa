import { useEffect, useState } from 'react';
import { Check, Wrench } from 'lucide-react';
import {
  buildGeminiRepairPrompt,
  copyTextWithFallback,
} from '../../utils/gemini-helpers';
import type { ValidationIssue } from '../../utils/package-validator';

interface CopyRepairPromptButtonProps {
  rawOutput: string;
  errors: ValidationIssue[];
}

export function CopyRepairPromptButton({
  rawOutput,
  errors,
}: CopyRepairPromptButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopyRepair = async () => {
    const prompt = buildGeminiRepairPrompt(rawOutput, errors);
    const ok = await copyTextWithFallback(prompt);
    if (ok) setCopied(true);
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopyRepair()}
      className="clay-btn w-full py-2 px-3 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-1.5"
    >
      {copied ? (
        <>
          <Check size={14} strokeWidth={2.25} className="text-[#16A34A]" />
          Perintah perbaikan tersalin! Tempel ke AI
        </>
      ) : (
        <>
          <Wrench size={14} strokeWidth={2} className="text-[#5D6BFF]" />
          Salin Perintah Perbaikan ke AI
        </>
      )}
    </button>
  );
}

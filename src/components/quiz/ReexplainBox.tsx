import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, HelpCircle, Loader2, Sparkles } from 'lucide-react';
import { getActiveAiProfile } from '../../utils/ai/ai-storage';
import { hasProviderAccess } from '../../utils/ai/ai-presets';
import { useActiveAiProfile } from '../../hooks/useActiveAiProfile';
import type { Passage, Question, UserAnswer } from '../../types/snbt';
import { copyTextWithFallback } from '../../utils/gemini-helpers';
import {
  buildReexplainPrompt,
  requestReexplain,
} from '../../utils/reexplain-helper';
import { MathText } from '../math/MathText';

interface ReexplainBoxProps {
  question: Question;
  passage: Passage | null;
  userAnswer: UserAnswer | null;
}

export function ReexplainBox({ question, passage, userAnswer }: ReexplainBoxProps) {
  const { profile: activeProfile } = useActiveAiProfile();
  const [loading, setLoading] = useState(false);
  const [aiText, setAiText] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const prompt = useMemo(
    () => buildReexplainPrompt({ question, passage, userAnswer }),
    [question, passage, userAnswer],
  );

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, [question.id]);

  useEffect(() => {
    if (!copiedNotice) return;
    const timer = window.setTimeout(() => setCopiedNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [copiedNotice]);

  const handleCopyPrompt = async (customMessage?: string) => {
    const ok = await copyTextWithFallback(prompt);
    setCopiedNotice(
      ok
        ? (customMessage ?? 'Perintah Jelaskan Ulang tersalin! Tempel ke ChatGPT, Gemini, atau Claude.')
        : 'Gagal menyalin otomatis. Coba ulangi.',
    );
  };

  const handleReexplain = async () => {
    if (loading) {
      abortRef.current?.abort();
      abortRef.current = null;
      setLoading(false);
      return;
    }

    setErrorMsg(null);
    setCopiedNotice(null);

    let profile;
    try {
      profile = await getActiveAiProfile();
    } catch {
      setErrorMsg('Profil AI gagal dibaca dari penyimpanan perangkat.');
      return;
    }
    if (!hasProviderAccess(profile)) {
      await handleCopyPrompt(
        'Kunci API belum diisi — perintah Jelaskan Ulang langsung disalin untuk ditempel ke AI gratis.',
      );
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    const outcome = await requestReexplain({
      prompt,
      profile,
      signal: controller.signal,
    });

    if (controller.signal.aborted) return;
    setLoading(false);

    if (outcome.ok) {
      setAiText(outcome.text);
    } else if (outcome.code !== 'ABORTED') {
      setErrorMsg(outcome.message);
    }
  };

  return (
    <div className="flex flex-col gap-2 pt-1">
      <p className="text-[11px] font-medium text-[#7B84A6] px-0.5">
        Masih bingung? Minta penjelasan lebih sederhana
      </p>
      {activeProfile && (
        <p className="text-xs text-(--text-muted) wrap-break-word">
          Profil Aktif · {activeProfile.name} · {activeProfile.model}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleReexplain()}
          className="clay-btn flex-1 min-w-40 py-2.5 px-3 text-xs font-semibold text-[#1D2042] inline-flex items-center justify-center gap-1.5"
        >
          {loading ? (
            <>
              <Loader2 size={14} strokeWidth={2} className="animate-spin text-[#5D6BFF]" />
              Menyiapkan penjelasan... (Batal)
            </>
          ) : (
            <>
              <HelpCircle size={14} strokeWidth={2} className="text-[#5D6BFF]" />
              Jelaskan Ulang
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => void handleCopyPrompt()}
          className="clay-pill py-2.5 px-3 text-xs font-semibold text-[#1D2042] inline-flex items-center justify-center gap-1.5 shrink-0"
        >
          {copiedNotice ? (
            <Check size={13} strokeWidth={2.25} className="text-[#16A34A]" />
          ) : (
            <Copy size={13} strokeWidth={2} className="text-[#5D6BFF]" />
          )}
          Salin ke AI Gratis
        </button>
      </div>

      {copiedNotice && (
        <p role="status" className="text-xs font-medium text-[#16A34A] bg-[#DCFCE7] px-3 py-2 rounded-xl">
          {copiedNotice}
        </p>
      )}

      {errorMsg && (
        <div className="bg-[#FEE2E2] text-[#DC2626] px-3 py-2.5 rounded-xl text-xs flex items-start gap-2">
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {aiText && (
        <div className="reading-surface p-4 flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#5D6BFF] inline-flex items-center gap-1.5">
            <Sparkles size={13} strokeWidth={2} />
            Penjelasan Lebih Sederhana
          </h3>
          <MathText text={aiText} spaced className="text-[#1D2042]" />
        </div>
      )}
    </div>
  );
}

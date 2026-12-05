import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Copy, PlusCircle, X } from 'lucide-react';
import type { Passage, Question } from '../../types/snbt';
import type { TryoutDifficulty, TryoutSlot } from '../../types/tryout';
import { copyTextWithFallback } from '../../utils/gemini-helpers';
import { extractJsonFromAiOutput } from '../../utils/json-extractor';
import { buildSnbtGeneratorPrompt, createSeedSuffix } from '../../utils/snbt-blueprint';
import { computeNextSlotBatch } from '../../utils/tryout-presets';

interface BatchImportModalProps {
  slot: TryoutSlot;
  difficulty: TryoutDifficulty;
  onImportBatch: (questions: Question[], passages: Passage[], batchTag: string) => number;
  onClose: () => void;
}

export function BatchImportModal({
  slot,
  difficulty,
  onImportBatch,
  onClose,
}: BatchImportModalProps) {
  const [seedSuffix, setSeedSuffix] = useState(() => createSeedSuffix());
  const [rawJson, setRawJson] = useState('');
  const [copyNotice, setCopyNotice] = useState<string | null>(null);
  const [importWarning, setImportWarning] = useState<string | null>(null);

  const nextBatch = computeNextSlotBatch(slot);
  const batchCount = nextBatch?.count ?? 5;
  const subBlockFocus = nextBatch?.subBlockFocus;

  const promptText = useMemo(
    () =>
      buildSnbtGeneratorPrompt({
        sourceType: 'text',
        topicId: '',
        customNotes: '',
        youtubeUrl: '',
        sourceText: `Susun batch soal autentik UTBK-SNBT subtes ${slot.subtest} (${slot.name})${
          subBlockFocus ? ` dengan fokus khusus pada ${subBlockFocus}` : ''
        }.`,
        subtests: [slot.subtest],
        questionCount: batchCount,
        difficulty,
        includeMixedTypes: true,
        randomizeAngle: true,
        seedSuffix,
        subBlockFocus,
      }),
    [slot.subtest, slot.name, batchCount, difficulty, seedSuffix, subBlockFocus],
  );

  const extraction = useMemo(() => {
    if (!rawJson.trim()) return null;
    return extractJsonFromAiOutput(rawJson);
  }, [rawJson]);

  const matchingQuestions = useMemo(() => {
    if (!extraction || !extraction.ok) return [];
    return extraction.pkg.subtests
      .flatMap((section) => section.questions)
      .filter((q) => q.subtest === slot.subtest);
  }, [extraction, slot.subtest]);

  const handleCopyPrompt = async () => {
    const ok = await copyTextWithFallback(promptText);
    if (ok) {
      setCopyNotice('Prompt batch tersalin! Tempel ke ChatGPT, Gemini, atau Claude.');
      setSeedSuffix(createSeedSuffix());
    } else {
      setCopyNotice('Gagal menyalin otomatis. Coba ulangi atau gunakan browser modern.');
    }
  };

  const handleConfirmImport = () => {
    if (!extraction || !extraction.ok) return;
    setImportWarning(null);
    const allIncoming = extraction.pkg.subtests.flatMap((s) => s.questions);
    const addedCount = onImportBatch(allIncoming, extraction.pkg.passages, seedSuffix);
    if (addedCount === 0) {
      setImportWarning(
        `0 soal ditambahkan: pastikan subtes soal adalah ${slot.subtest} dan tidak duplikat dengan soal yang sudah ada di slot ini.`,
      );
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D2042]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Impor batch ${slot.subtest}`}
    >
      <div className="clay-card w-full max-w-md max-h-[88dvh] overflow-y-auto p-5 flex flex-col gap-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#1D2042]">
              Mode Gratis · {slot.subtest} (+{batchCount} soal)
            </h2>
            <p className="text-xs text-[#7B84A6] mt-0.5">{slot.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="clay-btn p-2 text-[#1D2042]"
          >
            <X size={16} />
          </button>
        </div>

        {subBlockFocus && (
          <p className="text-xs font-medium text-[#5D6BFF] bg-[#EEF1FF] px-3 py-1.5 rounded-xl">
            Fokus sub-blok: {subBlockFocus}
          </p>
        )}

        <button
          type="button"
          onClick={() => void handleCopyPrompt()}
          className="clay-accent w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2"
        >
          <Copy size={14} strokeWidth={2} />
          1. Salin Prompt Batch ({batchCount} Soal {slot.subtest})
        </button>

        {copyNotice && (
          <p className="text-xs font-medium text-[#16A34A] bg-[#DCFCE7] px-3 py-2 rounded-xl">
            {copyNotice}
          </p>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-[#1D2042]">
            2. Tempel Output JSON dari AI
          </span>
          <textarea
            rows={6}
            value={rawJson}
            onChange={(e) => {
              setRawJson(e.target.value);
              setImportWarning(null);
            }}
            placeholder='Tempel seluruh jawaban AI (termasuk ```json ... ```)...'
            className="clay-inset p-3 rounded-xl text-xs font-mono text-[#1D2042] focus:outline-none allow-select"
          />
        </label>

        {extraction && !extraction.ok && (
          <div className="bg-[#FEE2E2] text-[#DC2626] px-3 py-2 rounded-xl text-xs flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{extraction.errors[0]?.message ?? 'Format JSON belum valid.'}</span>
          </div>
        )}

        {extraction && extraction.ok && (
          <div className="bg-[#DCFCE7] text-[#16A34A] px-3 py-2 rounded-xl text-xs flex items-center gap-2 font-medium">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>
              JSON valid · {matchingQuestions.length} soal cocok untuk {slot.subtest}
            </span>
          </div>
        )}

        {importWarning && (
          <div className="bg-[#FEF3C7] text-[#B45309] px-3 py-2.5 rounded-xl text-xs flex items-start gap-2 font-medium">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{importWarning}</span>
          </div>
        )}

        <button
          type="button"
          disabled={!extraction || !extraction.ok}
          onClick={handleConfirmImport}
          className="clay-btn w-full py-3 px-4 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-2 disabled:opacity-45"
        >
          <PlusCircle size={15} strokeWidth={2} />
          Tambahkan ke Slot {slot.subtest}
        </button>
      </div>
    </div>
  );
}

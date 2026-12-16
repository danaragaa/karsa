import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Copy, PlusCircle } from 'lucide-react';
import type { Passage, Question } from '../../types/snbt';
import type { TryoutDifficulty, TryoutSlot } from '../../types/tryout';
import { copyTextWithFallback } from '../../utils/gemini-helpers';
import { extractJsonFromAiOutput } from '../../utils/json-extractor';
import { buildSnbtGeneratorPrompt, createSeedSuffix } from '../../utils/snbt-blueprint';
import { computeNextSlotBatch, type SlotBatchSizeMode } from '../../utils/tryout-presets';
import { BottomSheet } from '../clay/BottomSheet';
import { CopyRepairPromptButton } from '../generate/CopyRepairPromptButton';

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
  const [batchMode, setBatchMode] = useState<SlotBatchSizeMode>('full_remaining');
  const [rawJson, setRawJson] = useState('');
  const [copyNotice, setCopyNotice] = useState<string | null>(null);
  const [importWarning, setImportWarning] = useState<string | null>(null);

  const remaining = Math.max(0, slot.targetCount - slot.questions.length);
  const safeBatch = computeNextSlotBatch(slot, 'safe_10');
  const safeCount = safeBatch?.count ?? 10;
  const effectiveMode: SlotBatchSizeMode = remaining > 10 ? batchMode : 'safe_10';
  const nextBatch = computeNextSlotBatch(slot, effectiveMode);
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
      setCopyNotice('Perintah tersalin! Tempel ke ChatGPT, Gemini, atau Claude, lalu salin hasilnya ke bawah.');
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
    <BottomSheet
      ariaLabel={`Masukkan banyak soal ${slot.subtest}`}
      title={`Masukkan Banyak Soal · ${slot.subtest}`}
      subtitle={`${slot.name} (+${batchCount} soal)`}
      desktopSize="lg"
      onClose={onClose}
    >

        {remaining > 10 && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setBatchMode('full_remaining')}
              className={`py-2 px-2.5 text-xs font-semibold tabular-nums ${
                batchMode === 'full_remaining' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
              }`}
            >
              Langsung Penuh ({remaining} soal)
            </button>
            <button
              type="button"
              onClick={() => setBatchMode('safe_10')}
              className={`py-2 px-2.5 text-xs font-semibold tabular-nums ${
                batchMode === 'safe_10' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
              }`}
            >
              Bertahap ({safeCount} soal)
            </button>
          </div>
        )}

        {subBlockFocus && (
          <p className="text-xs font-medium text-[#5D6BFF] bg-[#EEF1FF] px-3 py-1.5 rounded-xl leading-relaxed">
            Fokus sub-blok: {subBlockFocus}
          </p>
        )}

        <button
          type="button"
          onClick={() => void handleCopyPrompt()}
          className="clay-accent w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2"
        >
          <Copy size={14} strokeWidth={2} />
          1. Salin Perintah AI ({batchCount} Soal {slot.subtest})
        </button>

        {batchCount >= 20 && (
          <p className="text-[11px] text-[#7B84A6] leading-relaxed">
            Jika output JSON terpotong oleh AI gratis, beralih ke mode Bertahap ({safeCount} soal).
          </p>
        )}

        {copyNotice && (
          <p className="text-xs font-medium text-[#16A34A] bg-[#DCFCE7] px-3 py-2 rounded-xl">
            {copyNotice}
          </p>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-[#1D2042]">
            2. Tempel Jawaban dari AI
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
          <div className="bg-[#FEE2E2] text-[#DC2626] px-3 py-2.5 rounded-xl text-xs flex flex-col gap-2">
            <div className="flex items-start gap-2 font-semibold">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>Validasi gagal ({extraction.errors.length} masalah)</span>
            </div>
            <ul className="max-h-28 overflow-y-auto flex flex-col gap-1">
              {extraction.errors.slice(0, 4).map((err, idx) => (
                <li key={`${err.path}-${idx}`} className="leading-relaxed">
                  <span className="font-mono font-semibold">{err.path}</span>: {err.message}
                </li>
              ))}
            </ul>
            <CopyRepairPromptButton rawOutput={rawJson} errors={extraction.errors} />
          </div>
        )}

        {extraction && extraction.ok && (
          <div className="bg-[#DCFCE7] text-[#16A34A] px-3 py-2 rounded-xl text-xs flex items-center gap-2 font-medium">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>
              Siap dimasukkan · {matchingQuestions.length} soal cocok untuk {slot.subtest}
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
          Masukkan ke {slot.subtest}
        </button>
    </BottomSheet>
  );
}

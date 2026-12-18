import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Copy, PlusCircle } from 'lucide-react';
import type { Passage, Question } from '../../types/snbt';
import type { TryoutDifficulty, TryoutSlot } from '../../types/tryout';
import { copyTextWithFallback } from '../../utils/gemini-helpers';
import { buildSnbtGeneratorPrompt, createSeedSuffix, type GeneratorConfig } from '../../utils/snbt-blueprint';
import { buildSnbtMarkdownPrompt } from '../../utils/snbt-markdown-prompt';
import { smartImportPackage, type SmartImportFormat } from '../../utils/smart-package-import';
import { normalizeSubtestCode } from '../../utils/subtest-code';
import { computeNextSlotBatch, type SlotBatchSizeMode } from '../../utils/tryout-presets';
import { BottomSheet } from '../clay/BottomSheet';
import { PackageValidationAlert } from '../generate/PackageValidationAlert';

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
  const [batchMode, setBatchMode] = useState<SlotBatchSizeMode>('safe_10');
  const [promptFormat, setPromptFormat] = useState<SmartImportFormat>('markdown');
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

  const promptText = useMemo(() => {
    const cfg: GeneratorConfig = {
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
    };
    return promptFormat === 'markdown'
      ? buildSnbtMarkdownPrompt(cfg)
      : buildSnbtGeneratorPrompt(cfg);
  }, [slot.subtest, slot.name, batchCount, difficulty, seedSuffix, subBlockFocus, promptFormat]);

  const extraction = useMemo(
    () => (rawJson.trim() ? smartImportPackage(rawJson) : null),
    [rawJson],
  );

  const matchingQuestions = useMemo(() => {
    if (!extraction || !extraction.ok) return [];
    return extraction.pkg.subtests
      .flatMap((section) => section.questions)
      .filter((q) => (normalizeSubtestCode(q.subtest) ?? q.subtest) === slot.subtest);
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
            onClick={() => setBatchMode('safe_10')}
            className={`min-h-11 py-2 px-2.5 text-xs font-semibold tabular-nums ${
              batchMode === 'safe_10' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
            }`}
          >
            Bertahap ({safeCount} soal)
          </button>
          <button
            type="button"
            onClick={() => setBatchMode('full_remaining')}
            className={`min-h-11 py-2 px-2.5 text-xs font-semibold tabular-nums ${
              batchMode === 'full_remaining' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
            }`}
          >
            Langsung Penuh ({remaining} soal)
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Format prompt salin">
        <button
          type="button"
          aria-pressed={promptFormat === 'markdown'}
          onClick={() => setPromptFormat('markdown')}
          className={`min-h-11 py-2 px-2.5 text-xs font-semibold ${
            promptFormat === 'markdown' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
          }`}
        >
          Format Teks (Disarankan)
        </button>
        <button
          type="button"
          aria-pressed={promptFormat === 'json'}
          onClick={() => setPromptFormat('json')}
          className={`min-h-11 py-2 px-2.5 text-xs font-semibold ${
            promptFormat === 'json' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
          }`}
        >
          JSON
        </button>
      </div>

      {subBlockFocus && (
        <p className="text-xs font-medium text-[#5D6BFF] bg-[#EEF1FF] px-3 py-1.5 rounded-xl leading-relaxed">
          Fokus sub-blok: {subBlockFocus}
        </p>
      )}

      <button
        type="button"
        onClick={() => void handleCopyPrompt()}
        className="clay-accent w-full min-h-11 py-2.5 px-4 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2"
      >
        <Copy size={14} strokeWidth={2} />
        1. Salin Perintah {promptFormat === 'markdown' ? 'Teks' : 'JSON'} ({batchCount} Soal {slot.subtest})
      </button>

      {batchCount >= 20 && (
        <p className="text-[11px] text-[#7B84A6] leading-relaxed">
          Jika output terpotong oleh AI gratis, pilih mode Bertahap ({safeCount} soal).
        </p>
      )}

      {copyNotice && (
        <p className="clay-feedback-correct px-3 py-2 rounded-xl text-xs font-medium">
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
          placeholder="Tempel hasil Teks Terstruktur atau JSON dari AI di sini..."
          className="clay-inset p-3 rounded-xl text-xs font-mono text-[#1D2042] focus:outline-none allow-select"
        />
      </label>

      {extraction && (
        <PackageValidationAlert
          warnings={extraction.warnings}
          errors={!extraction.ok ? extraction.errors : undefined}
          rawOutput={rawJson}
          maxErrors={4}
          failureTitle={!extraction.ok ? `Validasi gagal (${extraction.errors.length} masalah)` : undefined}
          showRepairButton
        />
      )}

      {extraction && extraction.ok && (
        matchingQuestions.length > 0 ? (
          <div className="clay-feedback-correct px-3 py-2 rounded-xl text-xs flex items-center gap-2 font-medium">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>
              Siap dimasukkan · {matchingQuestions.length} soal cocok untuk {slot.subtest}
            </span>
          </div>
        ) : (
          <div role="alert" className="clay-feedback-wrong px-3 py-2.5 rounded-xl text-xs flex items-start gap-2 font-medium">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>
              Tidak ada soal bertipe {slot.subtest} yang cocok. Pastikan header Subtes: {slot.subtest} atau gunakan soal tanpa tag subtes berbeda.
            </span>
          </div>
        )
      )}

      {importWarning && (
        <div className="clay-feedback-doubt px-3 py-2.5 rounded-xl text-xs flex items-start gap-2 font-medium">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{importWarning}</span>
        </div>
      )}

      <button
        type="button"
        disabled={!extraction || !extraction.ok || matchingQuestions.length === 0}
        onClick={handleConfirmImport}
        className="clay-btn w-full min-h-11 py-3 px-4 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-2 disabled:opacity-45"
      >
        <PlusCircle size={15} strokeWidth={2} />
        Masukkan ke {slot.subtest}
      </button>
    </BottomSheet>
  );
}

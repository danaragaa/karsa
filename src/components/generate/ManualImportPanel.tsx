import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  Play,
  Timer,
  Trash2,
} from 'lucide-react';
import { upsertPackageSafely } from '../../db/database';
import { extractJsonFromAiOutput } from '../../utils/json-extractor';
import { canSplitPuStrictly } from '../../utils/strict-pu';
import { CopyRepairPromptButton } from './CopyRepairPromptButton';

interface ManualImportPanelProps {
  rawJson: string;
  onRawJsonChange: (value: string) => void;
  existingPackageIds: string[];
  onPackageSaved: (packageId: string) => void;
  autoScrollSummaryTick: number;
  autoScrollPanelTick: number;
}

export function ManualImportPanel({
  rawJson,
  onRawJsonChange,
  existingPackageIds,
  onPackageSaved,
  autoScrollSummaryTick,
  autoScrollPanelTick,
}: ManualImportPanelProps) {
  const navigate = useNavigate();
  const panelRef = useRef<HTMLElement | null>(null);
  const validSummaryRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [pasteHint, setPasteHint] = useState<string | null>(null);
  const [savingMode, setSavingMode] = useState<'practice' | 'simulation' | null>(null);

  const validation = useMemo(
    () => (rawJson.trim() ? extractJsonFromAiOutput(rawJson) : null),
    [rawJson],
  );

  useEffect(() => {
    if (autoScrollSummaryTick === 0) return;
    const id = window.requestAnimationFrame(() => {
      validSummaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [autoScrollSummaryTick]);

  useEffect(() => {
    if (autoScrollPanelTick === 0) return;
    const id = window.requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [autoScrollPanelTick]);

  const willOverwrite =
    validation?.ok === true && existingPackageIds.includes(validation.pkg.id);

  const handlePasteFromClipboard = async () => {
    setPasteHint(null);
    try {
      if (!navigator.clipboard?.readText) {
        throw new Error('Clipboard API tidak tersedia');
      }
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setPasteHint('Belum ada teks tersalin — salin jawaban dari AI dulu ya.');
        return;
      }
      onRawJsonChange(text);
    } catch {
      setPasteHint(
        'Tempel langsung dibatasi perangkat — ketuk tahan di kotak bawah lalu pilih Tempel.',
      );
      textareaRef.current?.focus();
    }
  };

  const handleSaveAndStart = async (targetMode: 'practice' | 'simulation') => {
    if (!validation || !validation.ok || savingMode) return;
    setSavingMode(targetMode);
    try {
      await upsertPackageSafely(validation.pkg);
      onPackageSaved(validation.pkg.id);

      const params = new URLSearchParams({ packageId: validation.pkg.id, mode: targetMode });
      const activeSections = validation.pkg.subtests.filter(
        (section) => section.questions.length > 0,
      );
      if (activeSections.length === 1) {
        params.set('subtest', activeSections[0].code);
      } else if (targetMode === 'simulation' && canSplitPuStrictly(activeSections)) {
        params.set('strictPu', '1');
      }
      navigate(`/quiz?${params.toString()}`);
    } finally {
      setSavingMode(null);
    }
  };

  return (
    <section
      ref={panelRef}
      className="clay-card p-4 flex flex-col gap-3"
      aria-label="Hasil paket dan tempel JSON"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#1D2042]">
          Masukkan Hasil Soal dari AI
        </h2>
        {rawJson.trim().length > 0 && (
          <button
            type="button"
            onClick={() => {
              onRawJsonChange('');
              setPasteHint(null);
            }}
            aria-label="Bersihkan kotak JSON"
            className="clay-pill px-2.5 py-1 text-[11px] font-semibold text-[#7B84A6] inline-flex items-center gap-1"
          >
            <Trash2 size={12} strokeWidth={2} />
            Bersihkan
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => void handlePasteFromClipboard()}
        className="clay-btn w-full py-2.5 px-4 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-2"
      >
        <ClipboardPaste size={16} strokeWidth={1.75} className="text-[#5D6BFF]" />
        Tempel Hasil Salinan
      </button>

      {pasteHint && (
        <p role="status" className="text-xs leading-relaxed text-[#7B84A6]">
          {pasteHint}
        </p>
      )}

      <textarea
        ref={textareaRef}
        rows={4}
        value={rawJson}
        onChange={(e) => {
          onRawJsonChange(e.target.value);
          if (pasteHint) setPasteHint(null);
        }}
        placeholder="Tempel seluruh balasan dari AI di sini (atau terisi otomatis saat membuat soal otomatis)..."
        className="clay-inset w-full p-3.5 text-xs leading-relaxed text-[#1D2042] placeholder:text-[#7B84A6] focus:outline-none focus:ring-2 focus:ring-[#5D6BFF]/40"
      />

      {validation && !validation.ok && (
        <div className="clay-feedback-wrong rounded-2xl p-4 flex flex-col gap-2">
          <p className="inline-flex items-center gap-2 text-xs font-semibold">
            <AlertCircle size={15} strokeWidth={2} />
            Format jawaban AI belum pas ({validation.errors.length} bagian)
          </p>
          <ul className="max-h-40 overflow-y-auto flex flex-col gap-1 text-xs">
            {validation.errors.slice(0, 8).map((err, idx) => (
              <li key={`${err.path}-${idx}`} className="leading-relaxed">
                <span className="font-mono font-semibold">{err.path}</span>: {err.message}
              </li>
            ))}
          </ul>
          <CopyRepairPromptButton rawOutput={rawJson} errors={validation.errors} />
        </div>
      )}

      {validation && validation.ok && (
        <div ref={validSummaryRef} className="flex flex-col gap-3">
          <div className="reading-surface p-4 flex flex-col gap-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
              <CheckCircle2 size={14} strokeWidth={2} />
              Paket soal siap dikerjakan!
            </p>
            <p className="text-sm font-semibold text-[#1D2042]">{validation.pkg.title}</p>
            <p className="text-xs text-[#7B84A6] tabular-nums">
              {validation.subtestCount} subtes · {validation.totalQuestions} soal (
              {validation.typeCounts.singleChoice} PG · {validation.typeCounts.complexTable}{' '}
              Tabel · {validation.typeCounts.shortAnswer} Isian)
            </p>
          </div>

          {willOverwrite && (
            <p className="clay-feedback-doubt rounded-xl p-3 text-xs leading-relaxed">
              ID paket <span className="font-semibold">{validation.pkg.id}</span> sudah ada dan
              akan diperbarui.
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={savingMode !== null}
              onClick={() => void handleSaveAndStart('practice')}
              className="clay-accent py-3 px-3 text-xs font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Play size={15} strokeWidth={2} />
              {savingMode === 'practice' ? 'Menyimpan...' : 'Simpan & Latihan'}
            </button>
            <button
              type="button"
              disabled={savingMode !== null}
              onClick={() => void handleSaveAndStart('simulation')}
              className="clay-btn py-3 px-3 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Timer size={15} strokeWidth={2} />
              {savingMode === 'simulation' ? 'Menyimpan...' : 'Simpan & Simulasi'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

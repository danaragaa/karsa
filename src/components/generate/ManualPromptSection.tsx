import { Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import type { SmartImportFormat } from '../../utils/smart-package-import';

interface ManualPromptSectionProps {
  manualPrompt: string;
  promptFormat: SmartImportFormat;
  onPromptFormatChange: (format: SmartImportFormat) => void;
  attachedFileName?: string;
  copyNotice: string | null;
  showPreview: boolean;
  onTogglePreview: () => void;
  onCopyPrompt: () => void;
}

export function ManualPromptSection({
  manualPrompt,
  promptFormat,
  onPromptFormatChange,
  attachedFileName,
  copyNotice,
  showPreview,
  onTogglePreview,
  onCopyPrompt,
}: ManualPromptSectionProps) {
  return (
    <div className="border-t border-(--border-reading) pt-3.5 flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#1D2042]">
          Jalur B · Mode Gratis (Salin Prompt)
        </h2>
        <button
          type="button"
          onClick={onTogglePreview}
          className="clay-pill min-h-11 px-3 py-1.5 text-xs font-semibold text-[#1D2042] inline-flex items-center gap-1"
        >
          {showPreview ? 'Tutup' : 'Pratinjau'}
          {showPreview ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Format prompt salin">
        <button
          type="button"
          aria-pressed={promptFormat === 'markdown'}
          onClick={() => onPromptFormatChange('markdown')}
          className={`min-h-11 px-2.5 py-2 text-xs font-semibold ${
            promptFormat === 'markdown' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
          }`}
        >
          Format Teks (Disarankan)
        </button>
        <button
          type="button"
          aria-pressed={promptFormat === 'json'}
          onClick={() => onPromptFormatChange('json')}
          className={`min-h-11 px-2.5 py-2 text-xs font-semibold ${
            promptFormat === 'json' ? 'clay-pill-accent text-white' : 'clay-pill text-[#1D2042]'
          }`}
        >
          JSON
        </button>
      </div>

      <button
        type="button"
        onClick={onCopyPrompt}
        className="clay-btn w-full min-h-11 py-2.5 px-4 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-2"
      >
        {copyNotice ? (
          <Check size={16} strokeWidth={2} className="text-[#16A34A]" />
        ) : (
          <Copy size={16} strokeWidth={1.75} className="text-[#5D6BFF]" />
        )}
        Salin Prompt {promptFormat === 'markdown' ? 'Teks Anti-Gagal' : 'JSON Lengkap'}
      </button>

      {attachedFileName && (
        <p className="text-[11px] leading-relaxed text-[#7B84A6]">
          Tips Mode Gratis: lampirkan file <span className="font-semibold">{attachedFileName}</span> secara manual saat menempel prompt di chat AI.
        </p>
      )}

      {copyNotice && (
        <p role="status" className="reading-surface px-3.5 py-2.5 text-xs font-medium text-[#1D2042]">
          {copyNotice}
        </p>
      )}

      {showPreview && (
        <pre className="reading-surface allow-select p-3.5 max-h-56 overflow-y-auto whitespace-pre-wrap wrap-break-word text-xs leading-relaxed text-[#1D2042] font-sans">
          {manualPrompt}
        </pre>
      )}
    </div>
  );
}

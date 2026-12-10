import {
  AlertCircle,
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  KeyRound,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import { hasProviderAccess } from '../../utils/ai/ai-presets';
import type { AiProviderProfile } from '../../utils/ai/ai-types';
import type { GeminiFailure, GeminiStage } from '../../utils/gemini-helpers';

interface AutoGeneratePanelProps {
  profile: AiProviderProfile;
  builtPrompt: string;
  attachedFileName?: string;
  isGenerating: boolean;
  stage: GeminiStage | null;
  apiError: GeminiFailure | null;
  apiSuccessNote: string | null;
  copyNotice: string | null;
  showPreview: boolean;
  onTogglePreview: () => void;
  onGenerateAuto: () => void;
  onRetry: () => void;
  canRetry: boolean;
  onCancelAuto: () => void;
  onOpenSettings: () => void;
  onCopyPrompt: () => void;
  onFallbackToManual: () => void;
}

const STAGE_LABEL: Record<GeminiStage, string> = {
  generating: 'Menghubungi AI & menyusun soal SNBT...',
  validating: 'Memvalidasi format JSON SNBT...',
  repairing: 'Memperbaiki struktur JSON otomatis (1/1)...',
};

export function AutoGeneratePanel({
  profile,
  builtPrompt,
  attachedFileName,
  isGenerating,
  stage,
  apiError,
  apiSuccessNote,
  copyNotice,
  showPreview,
  onTogglePreview,
  onGenerateAuto,
  onRetry,
  canRetry,
  onCancelAuto,
  onOpenSettings,
  onCopyPrompt,
  onFallbackToManual,
}: AutoGeneratePanelProps) {
  const hasAccess = hasProviderAccess(profile);
  const isSettingsError =
    apiError?.code === 'INVALID_KEY' || apiError?.code === 'MODEL_NOT_FOUND';
  const fallbackLabel =
    apiError?.code === 'QUOTA_EXCEEDED'
      ? 'Kuota API habis — Salin Prompt & Lanjut Mode Gratis'
      : 'Salin Prompt & Lanjut Mode Gratis';

  return (
    <section
      className="clay-card p-4 flex flex-col gap-3.5"
      aria-label="Buat soal otomatis atau salin prompt"
    >
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#1D2042]">
            Profil Aktif · {profile.name}
          </h2>
          <span className="text-[11px] font-medium text-[#7B84A6] truncate max-w-35">
            {profile.model}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isGenerating}
            onClick={onGenerateAuto}
            className="clay-accent flex-1 py-3 px-4 text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {isGenerating ? (
              <Loader2 size={17} strokeWidth={2} className="animate-spin" />
            ) : (
              <Sparkles size={17} strokeWidth={1.75} />
            )}
            {isGenerating
              ? 'Membuat Soal...'
              : hasAccess
                ? 'Buat Otomatis'
                : 'Atur API Key & Buat Otomatis'}
          </button>

          {isGenerating && (
            <button
              type="button"
              onClick={onCancelAuto}
              aria-label="Batalkan pembuatan soal"
              className="clay-btn px-3.5 py-3 text-xs font-semibold text-[#DC2626] inline-flex items-center gap-1 shrink-0"
            >
              <X size={15} strokeWidth={2} />
              Batal
            </button>
          )}
        </div>

        {isGenerating && stage && (
          <p role="status" className="reading-surface px-3.5 py-2.5 text-xs font-medium text-[#1D2042]">
            {STAGE_LABEL[stage]}
          </p>
        )}

        {apiSuccessNote && !isGenerating && (
          <p role="status" className={`${apiSuccessNote.startsWith('Permintaan dibatalkan.') ? 'reading-surface text-[#7B84A6]' : 'clay-feedback-correct'} rounded-2xl px-3.5 py-2.5 text-xs font-medium`}>
            {apiSuccessNote}
          </p>
        )}

        {apiError && !isGenerating && (
          <div
            role="alert"
            className={`rounded-2xl p-3.5 flex flex-col gap-2.5 text-xs leading-relaxed ${
              apiError.canFallbackToManual ? 'clay-feedback-doubt' : 'clay-feedback-wrong'
            }`}
          >
            <p className="flex items-start gap-2 font-medium">
              {apiError.canFallbackToManual ? (
                <AlertTriangle size={15} strokeWidth={2} className="shrink-0 mt-0.5" />
              ) : (
                <AlertCircle size={15} strokeWidth={2} className="shrink-0 mt-0.5" />
              )}
              <span>{apiError.message}</span>
            </p>

            {apiError.code === 'TIMEOUT' || apiError.code === 'NETWORK_ERROR' ? (
              <p>Pengaturan terakhir tetap tersimpan. Periksa koneksi lalu coba lagi.</p>
            ) : apiError.code === 'QUOTA_EXCEEDED' ? (
              <p>Tunggu kuota tersedia, atau lanjutkan lewat Salin Prompt.</p>
            ) : null}

            {canRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="clay-btn w-full min-h-11 px-3 text-xs font-semibold text-[#1D2042]"
              >
                Coba Lagi dengan Konfigurasi Tersimpan
              </button>
            )}

            {isSettingsError && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="clay-btn w-full py-2 px-3 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-1.5"
              >
                <KeyRound size={14} strokeWidth={2} className="text-[#5D6BFF]" />
                Buka Pengaturan AI
              </button>
            )}

            {apiError.canFallbackToManual && (
              <button
                type="button"
                onClick={onFallbackToManual}
                className="clay-btn w-full py-2.5 px-3 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-1.5"
              >
                <Copy size={14} strokeWidth={2} className="text-[#5D6BFF]" />
                {fallbackLabel}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-[#7B84A6]/20 pt-3.5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#1D2042]">
            Jalur B · Mode Gratis (Salin Prompt)
          </h2>
          <button
            type="button"
            onClick={onTogglePreview}
            className="clay-pill px-2.5 py-1 text-[11px] font-semibold text-[#1D2042] inline-flex items-center gap-1"
          >
            {showPreview ? 'Tutup' : 'Pratinjau'}
            {showPreview ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>

        <button
          type="button"
          onClick={onCopyPrompt}
          className="clay-btn w-full py-2.5 px-4 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-2"
        >
          {copyNotice ? (
            <Check size={16} strokeWidth={2} className="text-[#16A34A]" />
          ) : (
            <Copy size={16} strokeWidth={1.75} className="text-[#5D6BFF]" />
          )}
          Salin Prompt Terkalibrasi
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
            {builtPrompt}
          </pre>
        )}
      </div>
    </section>
  );
}

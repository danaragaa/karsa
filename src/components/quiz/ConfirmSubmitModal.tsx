import { AlertTriangle } from 'lucide-react';
import type { SubtestCode } from '../../types/snbt';

export type ConfirmAction =
  | 'next_section'
  | 'finish_exam'
  | 'finish_practice'
  | 'exit_exam';

interface ConfirmSubmitModalProps {
  action: ConfirmAction;
  subtestCode: SubtestCode;
  unansweredCount: number;
  doubtfulCount: number;
  onConfirm: () => void;
  onSaveAndExit?: () => void;
  onCancel: () => void;
}

export function ConfirmSubmitModal({
  action,
  subtestCode,
  unansweredCount,
  doubtfulCount,
  onConfirm,
  onSaveAndExit,
  onCancel,
}: ConfirmSubmitModalProps) {
  const isExit = action === 'exit_exam';
  const title =
    action === 'next_section'
      ? `Lanjut dari subtes ${subtestCode}?`
      : action === 'finish_exam'
        ? 'Kumpulkan simulasi sekarang?'
        : action === 'finish_practice'
          ? 'Akhiri sesi latihan sekarang?'
          : 'Keluar dari simulasi?';

  const description = isExit
    ? 'Kamu bisa menyimpan progres untuk dilanjutkan nanti, atau menghentikan simulasi dan membuang draft ini.'
    : action === 'next_section'
      ? `Subtes ${subtestCode} akan dikunci dan tidak dapat dibuka kembali.`
      : 'Semua jawaban akan dinilai dan ditampilkan di halaman hasil.';

  const confirmLabel =
    action === 'next_section'
      ? 'Ya, Lanjutkan'
      : action === 'finish_exam'
        ? 'Ya, Kumpulkan'
        : action === 'finish_practice'
          ? 'Ya, Selesaikan'
          : 'Hentikan & Buang';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
      className="fixed inset-0 z-50 bg-black/50 karsa-scrim flex items-center justify-center p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="clay-card karsa-dialog rounded-[28px] w-full max-w-md p-5 flex flex-col gap-4"
      >
        <div className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-[#1D2042]">{title}</h2>
          <p className="text-sm leading-relaxed text-[#7B84A6]">{description}</p>
        </div>

        {!isExit && doubtfulCount > 0 && (
          <div
            role="alert"
            className="clay-feedback-doubt rounded-2xl p-3 flex items-start gap-2 text-xs leading-relaxed"
          >
            <AlertTriangle size={15} strokeWidth={2} className="shrink-0 mt-0.5" />
            <span>
              Masih ada <strong>{doubtfulCount} soal bertanda Ragu-ragu</strong>. Periksa
              kembali sebelum mengunci jawaban.
            </span>
          </div>
        )}

        {!isExit && (
          <div className="clay-inset p-3 grid grid-cols-2 gap-2 text-xs tabular-nums">
            <div className="flex flex-col gap-1">
              <span className="text-[#7B84A6]">Belum dijawab</span>
              <span className="text-sm font-semibold text-[#1D2042]">
                {unansweredCount} soal
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[#7B84A6]">Ragu-ragu</span>
              <span className="text-sm font-semibold text-[#D97706]">
                {doubtfulCount} soal
              </span>
            </div>
          </div>
        )}

        {isExit ? (
          <div className="flex flex-col gap-2.5">
            {onSaveAndExit && (
              <button
                type="button"
                onClick={onSaveAndExit}
                className="clay-accent w-full py-3 px-4 text-sm font-semibold text-white"
              >
                Simpan & Keluar
              </button>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="clay-btn py-3 px-3 text-xs font-semibold text-[#1D2042]"
              >
                Lanjut Ujian
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="bg-[#DC2626] py-3 px-3 text-xs font-semibold text-white rounded-[20px]"
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="clay-btn py-3 px-4 text-sm font-semibold text-[#1D2042]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="clay-accent py-3 px-4 text-sm font-semibold text-white rounded-[20px]"
            >
              {confirmLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

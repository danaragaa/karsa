import type { SubtestCode } from '../../types/snbt';

export type ConfirmAction = 'next_section' | 'finish_exam' | 'exit_exam';

interface ConfirmSubmitModalProps {
  action: ConfirmAction;
  subtestCode: SubtestCode;
  unansweredCount: number;
  doubtfulCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmSubmitModal({
  action,
  subtestCode,
  unansweredCount,
  doubtfulCount,
  onConfirm,
  onCancel,
}: ConfirmSubmitModalProps) {
  const isExit = action === 'exit_exam';
  const title =
    action === 'next_section'
      ? `Lanjut dari subtes ${subtestCode}?`
      : action === 'finish_exam'
        ? 'Kumpulkan simulasi sekarang?'
        : 'Keluar dari simulasi?';

  const description = isExit
    ? 'Progres simulasi yang sedang berlangsung tidak akan disimpan.'
    : action === 'next_section'
      ? `Subtes ${subtestCode} akan dikunci dan tidak dapat dibuka kembali.`
      : 'Semua jawaban akan dinilai dan ditampilkan di halaman hasil.';

  const confirmLabel =
    action === 'next_section'
      ? 'Ya, Lanjutkan'
      : action === 'finish_exam'
        ? 'Ya, Kumpulkan'
        : 'Keluar';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
      className="fixed inset-0 z-50 bg-[#1D2042]/45 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="clay-card w-full max-w-md p-5 flex flex-col gap-4"
      >
        <div className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-[#1D2042]">{title}</h2>
          <p className="text-sm leading-relaxed text-[#7B84A6]">
            {description}
          </p>
        </div>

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
            className={`py-3 px-4 text-sm font-semibold text-white rounded-[20px] ${
              isExit ? 'bg-[#DC2626]' : 'clay-accent'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

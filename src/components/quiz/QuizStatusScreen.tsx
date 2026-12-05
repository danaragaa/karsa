import type { QuizSessionRecord, SubtestCode } from '../../types/snbt';

interface QuizStatusScreenProps {
  mode: QuizSessionRecord['mode'];
  subtest: SubtestCode | null;
  loadError: string | null;
  isReadyEmpty: boolean;
  onExit: () => void;
}

export function QuizStatusScreen({
  mode,
  subtest,
  loadError,
  isReadyEmpty,
  onExit,
}: QuizStatusScreenProps) {
  const emptyText =
    mode === 'error_bank'
      ? 'Tidak ada soal Error Bank yang perlu diulang'
      : `Belum ada soal untuk subtes ${subtest ?? 'pilihan ini'}`;
  const statusText = loadError ?? (isReadyEmpty ? emptyText : 'Memuat paket latihan');

  return (
    <main className="max-w-md mx-auto min-h-dvh px-4 safe-top safe-bottom flex items-center justify-center">
      <div className="clay-card p-6 w-full flex flex-col items-center gap-4 text-center">
        <p
          className={`text-sm font-medium ${
            loadError ? 'text-[#DC2626]' : isReadyEmpty ? 'text-[#1D2042]' : 'text-[#7B84A6]'
          }`}
        >
          {statusText}
        </p>
        {(loadError || isReadyEmpty) && (
          <button
            type="button"
            onClick={onExit}
            className={
              isReadyEmpty
                ? 'clay-accent px-5 py-3 text-sm font-semibold text-white'
                : 'clay-btn px-5 py-3 text-sm font-semibold text-[#1D2042]'
            }
          >
            {mode === 'error_bank' ? 'Kembali ke Error Bank' : 'Kembali ke Dashboard'}
          </button>
        )}
      </div>
    </main>
  );
}

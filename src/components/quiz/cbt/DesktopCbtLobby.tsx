import { useState, type FormEvent } from 'react';
import { Clock, Keyboard, LayoutGrid, Play, ShieldCheck } from 'lucide-react';
import type { SubtestSection } from '../../../types/snbt';
import { formatDuration } from '../../../utils/session-stats';

interface DesktopCbtLobbyProps {
  packageTitle: string;
  sections: SubtestSection[];
  participantName: string;
  participantNumber: string;
  onStartExam: (name: string, number: string, enterFullscreen: boolean) => void;
  onUseCompactMode: () => void;
}

export function DesktopCbtLobby({
  packageTitle,
  sections,
  participantName,
  participantNumber,
  onStartExam,
  onUseCompactMode,
}: DesktopCbtLobbyProps) {
  const [draftName, setDraftName] = useState(participantName);
  const [draftNumber, setDraftNumber] = useState(participantNumber);
  const [enterFullscreen, setEnterFullscreen] = useState(true);

  const totalQuestions = sections.reduce((sum, s) => sum + s.questions.length, 0);
  const totalDurationSeconds = sections.reduce((sum, s) => sum + s.durationSeconds, 0);
  const subtestSummary =
    sections.length === 1
      ? `${sections[0].code} · ${sections[0].name}`
      : `${sections.length} subtes / komponen`;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onStartExam(draftName, draftNumber, enterFullscreen);
  };

  return (
    <main className="min-h-dvh w-full max-w-5xl mx-auto px-6 py-8 flex items-center justify-center">
      <div className="w-full grid grid-cols-2 gap-5 items-stretch">
        <section
          aria-label="Tata tertib simulasi UTBK"
          className="clay-card rounded-3xl p-6 flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#5D6BFF]">
              <ShieldCheck size={15} strokeWidth={2} />
              Simulasi UTBK-SNBT BPPP
            </span>
            <h1 className="text-xl font-bold text-[#1D2042] wrap-break-word">
              Tata Tertib &amp; Panduan Ujian
            </h1>
            <p className="text-xs leading-relaxed text-(--text-muted)">
              Timer belum berjalan hingga Anda menekan tombol <strong>Mulai Ujian</strong>.
            </p>
          </div>

          <div className="flex flex-col gap-3 flex-1">
            <div className="clay-inset rounded-2xl p-3.5 flex items-start gap-3">
              <Clock size={17} strokeWidth={2} className="text-[#5D6BFF] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-[#1D2042] wrap-break-word">
                <p className="font-bold">Waktu per Subtes / Segmen</p>
                <p className="text-(--text-muted)">
                  Hitung mundur berjalan per subtes atau segmen (termasuk PU 3×10 menit) dan
                  otomatis lanjut saat waktu berakhir.
                </p>
              </div>
            </div>

            <div className="clay-inset rounded-2xl p-3.5 flex items-start gap-3">
              <Keyboard size={17} strokeWidth={2} className="text-[#5D6BFF] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-[#1D2042] wrap-break-word">
                <p className="font-bold">Navigasi Keyboard CBT</p>
                <p className="text-(--text-muted)">
                  Gunakan <span className="font-semibold text-[#1D2042]">A–E</span> atau{' '}
                  <span className="font-semibold text-[#1D2042]">1–5</span> untuk memilih opsi,{' '}
                  <span className="font-semibold text-[#1D2042]">← / →</span> berpindah soal, dan{' '}
                  <span className="font-semibold text-[#1D2042]">R</span> untuk tanda Ragu-ragu.
                </p>
              </div>
            </div>

            <div className="clay-inset rounded-2xl p-3.5 flex items-start gap-3">
              <LayoutGrid size={17} strokeWidth={2} className="text-[#5D6BFF] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-[#1D2042] wrap-break-word">
                <p className="font-bold">Kode Warna Status Soal</p>
                <p className="text-(--text-muted)">
                  Kotak nomor menggunakan warna <strong>Hijau</strong> (sudah dijawab),{' '}
                  <strong>Kuning</strong> (ragu-ragu), dan <strong>Putih/Netral</strong> (belum dijawab).
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="Konfirmasi data peserta"
          className="clay-card rounded-3xl p-6 flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <p className="text-xs font-bold uppercase tracking-wide text-[#5D6BFF]">
              Pra-Ujian
            </p>
            <h2 className="text-xl font-bold text-[#1D2042]">Konfirmasi Data Peserta</h2>
          </div>

          <div className="clay-inset rounded-2xl p-3.5 flex flex-col gap-1.5 text-xs">
            <div className="flex items-start justify-between gap-2">
              <span className="text-(--text-muted) shrink-0">Paket / Subtes</span>
              <span className="font-semibold text-[#1D2042] text-right wrap-break-word">
                {packageTitle} ({subtestSummary})
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 tabular-nums">
              <span className="text-(--text-muted)">Total Soal &amp; Durasi</span>
              <span className="font-bold text-[#5D6BFF]">
                {totalQuestions} soal · {formatDuration(totalDurationSeconds)}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3 flex-1">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-(--text-muted)">Nama Peserta</span>
              <input
                type="text"
                value={draftName}
                maxLength={48}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Nama lengkap peserta"
                className="w-full min-h-11 px-3.5 py-2.5 rounded-2xl bg-(--bg-reading) border border-(--border-reading) text-sm font-medium text-[#1D2042] focus:outline-2 focus:outline-[#5D6BFF]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-(--text-muted)">Nomor Peserta</span>
              <input
                type="text"
                value={draftNumber}
                maxLength={24}
                onChange={(e) => setDraftNumber(e.target.value)}
                placeholder="27-0102-0019"
                className="w-full min-h-11 px-3.5 py-2.5 rounded-2xl bg-(--bg-reading) border border-(--border-reading) text-sm font-medium text-[#1D2042] tabular-nums focus:outline-2 focus:outline-[#5D6BFF]"
              />
            </label>

            <label className="min-h-11 flex items-center gap-2.5 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={enterFullscreen}
                onChange={(e) => setEnterFullscreen(e.target.checked)}
                className="w-4.5 h-4.5 accent-[#5D6BFF] rounded"
              />
              <span className="text-xs font-semibold text-[#1D2042]">
                Masuk Layar Penuh (Fullscreen)
              </span>
            </label>

            <div className="mt-auto pt-2 flex flex-col gap-2">
              <button
                type="submit"
                className="clay-accent min-h-11 w-full rounded-2xl px-4 py-3 text-sm font-bold text-white inline-flex items-center justify-center gap-2"
              >
                <Play size={15} strokeWidth={2.2} />
                <span>Mulai Ujian</span>
              </button>
              <button
                type="button"
                onClick={onUseCompactMode}
                className="min-h-11 w-full rounded-2xl px-3 text-xs font-semibold text-(--text-muted) inline-flex items-center justify-center"
              >
                Gunakan Tampilan Ringkas
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

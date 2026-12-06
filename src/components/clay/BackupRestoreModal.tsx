import { useState, type ChangeEvent } from 'react';
import { AlertCircle, CheckCircle2, Copy, Download, ShieldCheck, Upload, X } from 'lucide-react';
import { exportKarsaBackup, restoreKarsaBackup, validateBackupJson, type BackupSummary, type KarsaBackupPayload } from '../../utils/backup-restore';
import { copyTextWithFallback } from '../../utils/gemini-helpers';

interface BackupRestoreModalProps {
  onRestored: (message: string) => Promise<void> | void;
  onClose: () => void;
}

function buildBackupFilename(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `karsa-backup-${y}${m}${d}.json`;
}

export default function BackupRestoreModal({ onRestored, onClose }: BackupRestoreModalProps) {
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [parsedBackup, setParsedBackup] = useState<{
    payload: KarsaBackupPayload;
    summary: BackupSummary;
    fileName: string;
  } | null>(null);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');

  const handleExportFile = async () => {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const payload = await exportKarsaBackup();
      const jsonText = JSON.stringify(payload, null, 2);
      const fileName = buildBackupFilename();
      const blob = new Blob([jsonText], { type: 'application/json' });

      if (typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
        const file = new File([blob], fileName, { type: 'application/json' });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: 'Backup Karsa SNBT' });
            setStatusMsg(`Backup "${fileName}" siap dibagikan/disimpan.`);
            return;
          } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') return;
          }
        }
      }

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setStatusMsg(`File "${fileName}" berhasil diunduh.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengekspor data backup.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyJson = async () => {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const payload = await exportKarsaBackup();
      const ok = await copyTextWithFallback(JSON.stringify(payload));
      if (ok) setStatusMsg('JSON backup berhasil disalin ke clipboard.');
      else setErrorMsg('Gagal menyalin otomatis. Gunakan tombol Ekspor File.');
    } finally {
      setBusy(false);
    }
  };

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setStatusMsg(null);
    const text = await file.text();
    const validated = validateBackupJson(text);
    if (!validated.ok) {
      setParsedBackup(null);
      setErrorMsg(validated.error);
      return;
    }
    setParsedBackup({ payload: validated.payload, summary: validated.summary, fileName: file.name });
    if (validated.summary.packageCount === 0) setRestoreMode('merge');
  };

  const handleConfirmRestore = async () => {
    if (!parsedBackup) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const { addedSessions } = await restoreKarsaBackup(parsedBackup.payload, restoreMode);
      const modeText = restoreMode === 'merge' ? 'digabungkan' : 'dipulihkan (timpa)';
      await onRestored(
        `Backup ${modeText}: ${parsedBackup.summary.packageCount} paket & ${addedSessions} sesi baru.`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memulihkan data backup.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D2042]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Backup dan Pulihkan Data"
    >
      <div className="clay-card w-full max-w-md max-h-[88dvh] overflow-y-auto p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#1D2042]">Backup &amp; Pulihkan Data</h2>
            <p className="text-xs text-[#7B84A6] mt-0.5">
              Simpan paket soal, riwayat sesi, Error Bank, &amp; progres materi.
            </p>
          </div>
          <button type="button" disabled={busy} onClick={onClose} aria-label="Tutup" className="clay-btn p-2 text-[#1D2042] disabled:opacity-40">
            <X size={16} />
          </button>
        </div>

        <div className="reading-surface px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#16A34A] font-medium">
          <ShieldCheck size={16} className="shrink-0" />
          <span>API Key AI tetap aman di perangkat dan tidak pernah ikut diekspor.</span>
        </div>

        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold text-[#1D2042]">Ekspor Progres Lokal</h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleExportFile()}
              className="clay-accent py-2.5 px-3 rounded-xl text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Download size={14} />
              Ekspor (.json)
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleCopyJson()}
              className="clay-btn py-2.5 px-3 text-xs font-semibold text-[#1D2042] inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Copy size={14} />
              Salin JSON
            </button>
          </div>
        </section>

        <section className="flex flex-col gap-2.5 pt-2 border-t border-[#7B84A6]/20">
          <h3 className="text-xs font-semibold text-[#1D2042]">Pulihkan dari File (.json)</h3>
          <label className="clay-btn py-2.5 px-4 text-xs font-semibold text-[#1D2042] inline-flex items-center justify-center gap-2 cursor-pointer">
            <Upload size={14} />
            Pilih File Backup (.json)
            <input
              type="file"
              accept="application/json,.json,*/*"
              onChange={(e) => void handleFileSelected(e)}
              className="hidden"
            />
          </label>

          {parsedBackup && (
            <div className="reading-surface p-3.5 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#16A34A]">
                <CheckCircle2 size={15} className="shrink-0" />
                <span className="truncate">{parsedBackup.fileName}</span>
              </div>
              <p className="text-xs text-[#1D2042] tabular-nums">
                {parsedBackup.summary.packageCount} paket · {parsedBackup.summary.sessionCount} sesi ·{' '}
                {parsedBackup.summary.errorBankCount} Error Bank · {parsedBackup.summary.topicProgressCount} topik
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRestoreMode('merge')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold ${
                    restoreMode === 'merge' ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
                  }`}
                >
                  Gabung Aman
                </button>
                <button
                  type="button"
                  disabled={parsedBackup.summary.packageCount === 0}
                  onClick={() => setRestoreMode('replace')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold disabled:opacity-40 ${
                    restoreMode === 'replace' ? 'bg-[#DC2626] text-white' : 'clay-btn text-[#DC2626]'
                  }`}
                >
                  Timpa Data Lama
                </button>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleConfirmRestore()}
                className="clay-accent w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white disabled:opacity-50"
              >
                {busy ? 'Memulihkan…' : 'Pulihkan Sekarang'}
              </button>
            </div>
          )}
        </section>

        {statusMsg && (
          <p className="bg-[#DCFCE7] text-[#16A34A] px-3 py-2 rounded-xl text-xs font-medium">{statusMsg}</p>
        )}
        {errorMsg && (
          <div className="bg-[#FEE2E2] text-[#DC2626] px-3 py-2 rounded-xl text-xs font-medium flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
}

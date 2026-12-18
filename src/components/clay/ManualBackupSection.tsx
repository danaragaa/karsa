import { useRef, useState, type ChangeEvent } from 'react';
import { Check, Copy, Download, HardDrive, Upload } from 'lucide-react';
import { recordBackupSuccess } from '../../utils/backup-reminder';
import {
  exportKarsaBackup,
  restoreKarsaBackup,
  validateBackupJson,
  type BackupSummary,
  type KarsaBackupPayload,
} from '../../utils/backup-restore';

interface ManualBackupSectionProps {
  onRestored?: (msg: string) => void | Promise<void>;
}

export function ManualBackupSection({ onRestored }: ManualBackupSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [pendingPayload, setPendingPayload] = useState<KarsaBackupPayload | null>(null);
  const [pendingSummary, setPendingSummary] = useState<BackupSummary | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const handleDownload = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const payload = await exportKarsaBackup();
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const dateStr = new Date().toISOString().slice(0, 10);
      const link = document.createElement('a');
      link.href = url;
      link.download = `karsa-backup-${dateStr}.json`;
      link.click();
      URL.revokeObjectURL(url);
      recordBackupSuccess();
      setFeedback({ kind: 'ok', text: 'File cadangan JSON berhasil diunduh.' });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Gagal membuat file cadangan.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCopyJson = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const payload = await exportKarsaBackup();
      await navigator.clipboard.writeText(JSON.stringify(payload));
      recordBackupSuccess();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
      setFeedback({ kind: 'ok', text: 'Data cadangan JSON disalin ke clipboard.' });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyalin data cadangan.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFeedback(null);
    try {
      const text = await file.text();
      const result = validateBackupJson(text);
      if (!result.ok) {
        setPendingPayload(null);
        setPendingSummary(null);
        setFeedback({ kind: 'err', text: result.error });
        return;
      }
      setPendingPayload(result.payload);
      setPendingSummary(result.summary);
    } catch {
      setFeedback({ kind: 'err', text: 'File cadangan gagal dibaca.' });
    }
  };

  const handleRestore = async () => {
    if (!pendingPayload) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await restoreKarsaBackup(pendingPayload, restoreMode);
      recordBackupSuccess();
      setPendingPayload(null);
      setPendingSummary(null);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('karsa:data-restored'));
      }
      const message = `Pemulihan selesai (${res.addedSessions} sesi ditambahkan).`;
      await onRestored?.(message);
      setFeedback({
        kind: 'ok',
        text: message,
      });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Pemulihan file cadangan gagal.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="clay-card p-4 sm:p-5 space-y-3.5">
      <div className="flex items-center gap-2.5">
        <div className="clay-inset w-10 h-10 rounded-2xl flex items-center justify-center text-(--text-muted) shrink-0">
          <HardDrive className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h3 className="font-brand text-base font-bold text-(--text-primary)">
            Cadangan Darurat (Opsional)
          </h3>
          <p className="text-xs text-(--text-muted) wrap-break-word">
            Ekspor atau pulihkan seluruh data secara manual dalam format file `.json`.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => void handleDownload()}
          disabled={busy}
          className="clay-btn min-h-11 min-w-11 px-3.5 text-xs font-bold text-(--text-primary) flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Unduh File (.json)</span>
        </button>
        <button
          type="button"
          onClick={() => void handleCopyJson()}
          disabled={busy}
          className="clay-btn min-h-11 min-w-11 px-3.5 text-xs font-bold text-(--text-primary) flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {copied ? <Check className="w-4 h-4 shrink-0" /> : <Copy className="w-4 h-4 shrink-0" />}
          <span>{copied ? 'Tersalin' : 'Salin JSON'}</span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => void handlePickFile(e)}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={busy}
        className="clay-btn w-full min-h-11 px-3.5 text-xs font-bold text-(--text-primary) flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <Upload className="w-4 h-4 shrink-0" />
        <span>Pilih File Cadangan untuk Dipulihkan</span>
      </button>

      {pendingSummary && pendingPayload && (
        <div className="clay-inset p-3.5 rounded-2xl space-y-2.5">
          <p className="text-xs font-semibold text-(--text-primary) wrap-break-word">
            Siap pulihkan: {pendingSummary.packageCount} paket, {pendingSummary.sessionCount} sesi,{' '}
            {pendingSummary.errorBankCount} ulasan.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRestoreMode('merge')}
              className={`min-h-11 rounded-xl text-xs font-bold px-2 ${
                restoreMode === 'merge' ? 'clay-btn text-(--accent-primary)' : 'text-(--text-muted)'
              }`}
            >
              Gabungkan Data
            </button>
            <button
              type="button"
              onClick={() => setRestoreMode('replace')}
              className={`min-h-11 rounded-xl text-xs font-bold px-2 ${
                restoreMode === 'replace' ? 'clay-btn text-(--fb-wrong-text)' : 'text-(--text-muted)'
              }`}
            >
              Timpa Semua
            </button>
          </div>
          <button
            type="button"
            onClick={() => void handleRestore()}
            disabled={busy}
            className="clay-accent w-full min-h-11 px-4 text-xs font-bold text-white disabled:opacity-60"
          >
            {busy ? 'Memulihkan...' : 'Pulihkan Sekarang'}
          </button>
        </div>
      )}

      {feedback && (
        <div
          className={`rounded-2xl border px-3.5 py-2.5 text-xs wrap-break-word ${
            feedback.kind === 'ok'
              ? 'border-(--fb-correct-border) bg-(--fb-correct-bg) text-(--fb-correct-text)'
              : 'border-(--fb-wrong-border) bg-(--fb-wrong-bg) text-(--fb-wrong-text)'
          }`}
        >
          {feedback.text}
        </div>
      )}
    </section>
  );
}

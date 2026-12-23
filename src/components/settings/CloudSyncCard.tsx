import { useState } from 'react';
import { Cloud, CloudOff, LogOut, RefreshCw } from 'lucide-react';
import { isCloudConfigured } from '../../lib/firebase';
import { signOutCloud } from '../../utils/cloud-auth';
import { useCloudSyncStatus } from '../../utils/cloud-sync-status';
import { triggerManualCloudSync } from '../../utils/cloud-sync-trigger';
import { CloudAuthForm } from './CloudAuthForm';

function formatLastSynced(ts: number | null): string {
  if (!ts) return 'Belum pernah tersinkron';
  return new Date(ts).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function describeStatus(status: string): string {
  switch (status) {
    case 'synced':
      return 'Tersinkron real-time';
    case 'syncing':
      return 'Sedang menyinkronkan...';
    case 'offline':
      return 'Offline — antrean siap kirim saat online';
    case 'error':
      return 'Sinkronisasi butuh perhatian';
    default:
      return 'Siap disinkronkan';
  }
}

export function CloudSyncCard() {
  const configured = isCloudConfigured();
  const snap = useCloudSyncStatus();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!configured) {
    return (
      <section className="clay-card p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="clay-inset w-10 h-10 rounded-2xl flex items-center justify-center text-(--text-muted)">
            <CloudOff className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-brand text-base font-bold text-(--text-primary)">
              Sinkronisasi Cloud Belum Aktif
            </h3>
            <p className="text-xs text-(--text-muted)">
              Variabel lingkungan Firebase belum dikonfigurasi pada build ini.
            </p>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-(--text-muted) wrap-break-word">
          Aplikasi berjalan penuh secara lokal (*offline-first*). Gunakan cadangan JSON manual di bawah bila ingin memindahkan data ke perangkat lain.
        </p>
      </section>
    );
  }

  const isSignedIn =
    snap.status !== 'signed_out' && snap.status !== 'disabled' && Boolean(snap.userEmail);

  const handleManualSync = async () => {
    setActionError(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      await triggerManualCloudSync();
      setInfoMsg('Sinkronisasi selesai.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Sinkronisasi manual gagal.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setActionError(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      await signOutCloud();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal keluar dari akun.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="clay-card p-4 sm:p-5 space-y-4">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="clay-accent w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0">
          <Cloud className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h3 className="font-brand text-base font-bold text-(--text-primary)">
            Sinkronisasi Cloud Real-Time
          </h3>
          <p className="text-xs text-(--text-muted) wrap-break-word">
            Paket soal, riwayat, Ulasan, & Mode Atomic tersinkron otomatis lintas HP dan laptop.
          </p>
        </div>
      </div>

      {isSignedIn ? (
        <div className="space-y-3">
          <div className="clay-inset p-3.5 rounded-2xl space-y-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-(--text-muted)">Akun aktif</span>
              <span className="text-xs font-bold text-(--text-primary) break-all">
                {snap.userEmail}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-(--text-muted)">Status</span>
              <span className="text-xs font-bold text-(--accent-primary)">
                {describeStatus(snap.status)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-(--text-muted)">Terakhir sinkron</span>
              <span className="text-xs text-(--text-primary)">
                {formatLastSynced(snap.lastSyncedAt)}
              </span>
            </div>
          </div>

          {snap.errorMessage && (
            <div className="rounded-2xl border border-(--fb-wrong-border) bg-(--fb-wrong-bg) px-3.5 py-2.5 text-xs text-(--fb-wrong-text) wrap-break-word">
              {snap.errorMessage}
            </div>
          )}
          {actionError && (
            <div className="rounded-2xl border border-(--fb-wrong-border) bg-(--fb-wrong-bg) px-3.5 py-2.5 text-xs text-(--fb-wrong-text) wrap-break-word">
              {actionError}
            </div>
          )}
          {infoMsg && (
            <div className="rounded-2xl border border-(--fb-correct-border) bg-(--fb-correct-bg) px-3.5 py-2.5 text-xs text-(--fb-correct-text) wrap-break-word">
              {infoMsg}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            {snap.accountMismatch ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={busy}
                className="clay-btn w-full min-h-11 min-w-11 px-4 text-xs font-bold text-(--fb-wrong-text) flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Keluar & Kembali ke Akun Lama</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => void handleManualSync()}
                  disabled={busy || snap.status === 'syncing'}
                  className="clay-btn flex-1 min-h-11 min-w-11 px-4 text-xs font-bold text-(--text-primary) flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 ${snap.status === 'syncing' ? 'animate-spin' : ''}`} />
                  <span>Sinkronkan Sekarang</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  disabled={busy}
                  className="clay-btn min-h-11 min-w-11 px-4 text-xs font-bold text-(--fb-wrong-text) flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar</span>
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <CloudAuthForm />
      )}
    </section>
  );
}

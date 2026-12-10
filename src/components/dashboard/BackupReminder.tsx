import { useEffect, useState } from 'react';
import { Archive, X } from 'lucide-react';
import {
  BACKUP_COMPLETED_EVENT,
  dismissBackupReminder,
  getBackupReminderDismissedUntil,
  getLastBackupAt,
  shouldShowBackupReminder,
} from '../../utils/backup-reminder';

interface BackupReminderProps {
  sessionCount: number;
  onOpen: () => void;
}

export function BackupReminder({ sessionCount, onOpen }: BackupReminderProps) {
  const [lastBackupAt, setLastBackupAt] = useState(getLastBackupAt);
  const [dismissedUntil, setDismissedUntil] = useState(getBackupReminderDismissedUntil);

  useEffect(() => {
    const refresh = () => {
      setLastBackupAt(getLastBackupAt());
      setDismissedUntil(0);
    };
    window.addEventListener(BACKUP_COMPLETED_EVENT, refresh);
    return () => window.removeEventListener(BACKUP_COMPLETED_EVENT, refresh);
  }, []);

  if (!shouldShowBackupReminder(sessionCount, lastBackupAt, dismissedUntil)) return null;

  return (
    <section className="col-span-2 clay-card p-3.5 flex flex-col gap-2.5" aria-label="Pengingat cadangan data">
      <div className="flex items-start gap-2.5">
        <span className="clay-inset min-h-11 min-w-11 shrink-0 rounded-2xl flex items-center justify-center text-[#5D6BFF]">
          <Archive size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="wrap-break-word text-xs font-semibold text-(--text-primary)">Amankan progres belajarmu</h2>
          <p className="wrap-break-word text-[11px] leading-relaxed text-(--text-muted)">Cadangkan paket, riwayat, dan catatan lokal.</p>
        </div>
        <button
          type="button"
          aria-label="Ingatkan lagi besok"
          onClick={() => setDismissedUntil(dismissBackupReminder())}
          className="clay-btn min-h-11 min-w-11 shrink-0 flex items-center justify-center text-(--text-muted)"
        >
          <X size={15} />
        </button>
      </div>
      <button type="button" onClick={onOpen} className="clay-accent w-full min-h-11 rounded-2xl px-3 text-xs font-semibold text-white">
        Cadangkan Data
      </button>
    </section>
  );
}

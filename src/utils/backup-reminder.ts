export const BACKUP_COMPLETED_EVENT = 'karsa:backup-completed';
export const BACKUP_REMINDER_SNOOZE_MS = 24 * 60 * 60 * 1000;
const LAST_BACKUP_KEY = 'karsa:last-backup-at:v1';
const DISMISSED_UNTIL_KEY = 'karsa:backup-reminder-dismissed-until:v1';
const BACKUP_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000;

function readTimestamp(key: string): number {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

export function getLastBackupAt(): number {
  return readTimestamp(LAST_BACKUP_KEY);
}

export function getBackupReminderDismissedUntil(): number {
  return readTimestamp(DISMISSED_UNTIL_KEY);
}

export function recordBackupSuccess(now = Date.now()): void {
  try {
    localStorage.setItem(LAST_BACKUP_KEY, String(now));
  } catch {
    // Pengingat tetap dapat dihitung ulang pada kunjungan berikutnya.
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(BACKUP_COMPLETED_EVENT));
}

export function dismissBackupReminder(now = Date.now()): number {
  const until = now + BACKUP_REMINDER_SNOOZE_MS;
  try {
    localStorage.setItem(DISMISSED_UNTIL_KEY, String(until));
  } catch {
    // Tombol tutup tetap menyembunyikan pengingat selama halaman aktif.
  }
  return until;
}

export function shouldShowBackupReminder(
  sessionCount: number,
  lastBackupAt: number,
  dismissedUntil: number,
  now = Date.now(),
): boolean {
  return sessionCount >= 1 && (!lastBackupAt || now - lastBackupAt >= BACKUP_INTERVAL_MS) && dismissedUntil <= now;
}

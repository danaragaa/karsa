import { BottomSheet } from './BottomSheet';
import { ManualBackupSection } from './ManualBackupSection';
import { CloudSyncCard } from '../settings/CloudSyncCard';

interface BackupRestoreModalProps {
  open?: boolean;
  onClose: () => void;
  onRestored?: (msg: string) => void | Promise<void>;
}

export function BackupRestoreModal({
  open = true,
  onClose,
  onRestored,
}: BackupRestoreModalProps) {
  if (!open) return null;

  return (
    <BottomSheet
      ariaLabel="Sinkronisasi dan Cadangan Data"
      title="Sinkronisasi & Cadangan"
      subtitle="Cloud real-time otomatis + cadangan file JSON manual"
      desktopSize="lg"
      onClose={onClose}
    >
      <div className="space-y-4">
        <CloudSyncCard />
        <ManualBackupSection onRestored={onRestored} />
      </div>
    </BottomSheet>
  );
}

export default BackupRestoreModal;

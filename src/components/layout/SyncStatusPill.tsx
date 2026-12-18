import { AlertCircle, Cloud, RefreshCw, WifiOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCloudSyncStatus, type CloudSyncStateKind } from '../../utils/cloud-sync-status';

interface SyncStatusPillProps {
  asLink?: boolean;
  compact?: boolean;
}

function getBadgeStyle(status: CloudSyncStateKind): {
  label: string;
  bgClass: string;
  textClass: string;
  spin?: boolean;
} | null {
  switch (status) {
    case 'synced':
      return {
        label: 'Tersinkron',
        bgClass: 'bg-(--fb-correct-bg) border border-(--fb-correct-border)',
        textClass: 'text-(--fb-correct-text)',
      };
    case 'syncing':
      return {
        label: 'Sinkron...',
        bgClass: 'bg-[#5D6BFF]/15 border border-[#5D6BFF]/35',
        textClass: 'text-(--accent-primary)',
        spin: true,
      };
    case 'offline':
      return {
        label: 'Offline',
        bgClass: 'bg-(--fb-doubt-bg) border border-(--fb-doubt-border)',
        textClass: 'text-(--fb-doubt-text)',
      };
    case 'error':
      return {
        label: 'Gangguan',
        bgClass: 'bg-(--fb-wrong-bg) border border-(--fb-wrong-border)',
        textClass: 'text-(--fb-wrong-text)',
      };
    default:
      return null;
  }
}

export function SyncStatusPill({ asLink = false, compact = false }: SyncStatusPillProps) {
  const navigate = useNavigate();
  const snap = useCloudSyncStatus();
  const badge = getBadgeStyle(snap.status);
  if (!badge) return null;

  const Icon =
    snap.status === 'syncing'
      ? RefreshCw
      : snap.status === 'offline'
        ? WifiOff
        : snap.status === 'error'
          ? AlertCircle
          : Cloud;

  const content = (
    <>
      <Icon className={`w-3.5 h-3.5 shrink-0 ${badge.spin ? 'animate-spin' : ''}`} />
      <span>{badge.label}</span>
    </>
  );

  if (asLink) {
    return (
      <button
        type="button"
        onClick={() => navigate('/settings')}
        title={snap.errorMessage ?? 'Buka pengaturan sinkronisasi cloud'}
        className={`inline-flex items-center justify-center gap-1.5 min-h-11 min-w-11 px-3 rounded-2xl text-xs font-bold transition-opacity active:opacity-80 ${badge.bgClass} ${badge.textClass}`}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      title={snap.errorMessage ?? undefined}
      className={`inline-flex items-center gap-1 rounded-full font-bold ${compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'} ${badge.bgClass} ${badge.textClass}`}
    >
      {content}
    </span>
  );
}

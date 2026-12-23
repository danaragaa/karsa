import { useSyncExternalStore } from 'react';
import { isCloudConfigured } from '../lib/firebase.ts';

export type CloudSyncStateKind =
  | 'disabled'
  | 'signed_out'
  | 'syncing'
  | 'synced'
  | 'offline'
  | 'error';

export interface CloudSyncStatusSnapshot {
  status: CloudSyncStateKind;
  userEmail: string | null;
  userUid: string | null;
  lastSyncedAt: number | null;
  errorMessage: string | null;
  accountMismatch: boolean;
}

const listeners = new Set<() => void>();

let currentSnapshot: CloudSyncStatusSnapshot = {
  status: isCloudConfigured() ? 'signed_out' : 'disabled',
  userEmail: null,
  userUid: null,
  lastSyncedAt: null,
  errorMessage: null,
  accountMismatch: false,
};

function emitChange() {
  for (const listener of listeners) listener();
}

export function getCloudSyncSnapshot(): CloudSyncStatusSnapshot {
  return currentSnapshot;
}

export function patchCloudSyncStatus(patch: Partial<CloudSyncStatusSnapshot>): void {
  const next: CloudSyncStatusSnapshot = { ...currentSnapshot, ...patch };
  if (
    next.status === currentSnapshot.status &&
    next.userEmail === currentSnapshot.userEmail &&
    next.userUid === currentSnapshot.userUid &&
    next.lastSyncedAt === currentSnapshot.lastSyncedAt &&
    next.errorMessage === currentSnapshot.errorMessage &&
    next.accountMismatch === currentSnapshot.accountMismatch
  ) {
    return;
  }
  currentSnapshot = next;
  emitChange();
}

export function useCloudSyncStatus(): CloudSyncStatusSnapshot {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    getCloudSyncSnapshot,
    getCloudSyncSnapshot,
  );
}

import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { getFirebaseDb, isCloudConfigured } from '../lib/firebase.ts';
import { subscribeAuthState, type CloudUser } from './cloud-auth.ts';
import { runSmartMergeSync, translateFirestoreError } from './cloud-firestore-io.ts';
import { attachCloudRealtimeListeners } from './cloud-realtime.ts';
import {
  ACCOUNT_MISMATCH_MESSAGE,
  checkAccountBinding,
  loadLocalSyncMeta,
  recordBoundUid,
} from './cloud-sync-meta.ts';
import { patchCloudSyncStatus } from './cloud-sync-status.ts';
import { registerCloudSyncHandlers } from './cloud-sync-trigger.ts';

const PUSH_DEBOUNCE_MS = 650;

function isBrowserOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

let engineInitialized = false;

export function initCloudSyncEngine(): () => void {
  if (!isCloudConfigured()) {
    patchCloudSyncStatus({
      status: 'disabled',
      userEmail: null,
      userUid: null,
      errorMessage: null,
      accountMismatch: false,
    });
    return () => {};
  }
  if (engineInitialized) return () => {};
  engineInitialized = true;

  let activeUser: CloudUser | null = null;
  let accountBlocked = false;
  let unsubSnapshot: (() => void) | null = null;
  let pushTimer: number | null = null;
  let syncInFlight: Promise<void> | null = null;
  let pendingPush = false;

  const handleSyncError = (err: unknown) => {
    if (!activeUser || accountBlocked) return;
    if (!isBrowserOnline()) {
      pendingPush = true;
      patchCloudSyncStatus({ status: 'offline', errorMessage: null });
      return;
    }
    patchCloudSyncStatus({ status: 'error', errorMessage: translateFirestoreError(err) });
  };

  const runSyncCycle = async (): Promise<void> => {
    if (!activeUser || accountBlocked) return;
    const firestore = getFirebaseDb();
    if (!firestore) return;
    if (!isBrowserOnline()) {
      pendingPush = true;
      patchCloudSyncStatus({ status: 'offline', errorMessage: null });
      return;
    }
    if (syncInFlight) {
      pendingPush = true;
      return syncInFlight;
    }
    pendingPush = false;
    patchCloudSyncStatus({ status: 'syncing', errorMessage: null, accountMismatch: false });
    const uid = activeUser.uid;

    syncInFlight = runSmartMergeSync(firestore, uid)
      .then((ts) => {
        if (activeUser?.uid !== uid || accountBlocked) return;
        patchCloudSyncStatus({ status: 'synced', lastSyncedAt: ts, errorMessage: null });
      })
      .catch(handleSyncError)
      .finally(() => {
        syncInFlight = null;
        if (pendingPush && activeUser && !accountBlocked && isBrowserOnline()) {
          scheduleDebouncedPush();
        }
      });

    return syncInFlight;
  };

  const scheduleDebouncedPush = () => {
    if (!activeUser || accountBlocked) return;
    pendingPush = true;
    if (!isBrowserOnline()) {
      patchCloudSyncStatus({ status: 'offline', errorMessage: null });
      return;
    }
    if (pushTimer !== null) window.clearTimeout(pushTimer);
    pushTimer = window.setTimeout(() => {
      pushTimer = null;
      void runSyncCycle();
    }, PUSH_DEBOUNCE_MS);
  };

  const flushPendingPush = () => {
    if (!activeUser || accountBlocked || !pendingPush) return;
    if (pushTimer !== null) {
      window.clearTimeout(pushTimer);
      pushTimer = null;
    }
    if (!isBrowserOnline()) return;
    void runSyncCycle();
  };

  const teardownUser = () => {
    if (pushTimer !== null) {
      window.clearTimeout(pushTimer);
      pushTimer = null;
    }
    pendingPush = false;
    unsubSnapshot?.();
    unsubSnapshot = null;
  };

  const unsubHandlers = registerCloudSyncHandlers(scheduleDebouncedPush, runSyncCycle);
  const unsubAuth = subscribeAuthState((user) => {
    const prevUid = activeUser?.uid ?? null;
    if (!user) {
      activeUser = null;
      accountBlocked = false;
      teardownUser();
      patchCloudSyncStatus({
        status: 'signed_out',
        userEmail: null,
        userUid: null,
        lastSyncedAt: loadLocalSyncMeta().lastSyncedAt,
        errorMessage: null,
        accountMismatch: false,
      });
      return;
    }

    const meta = loadLocalSyncMeta();
    if (checkAccountBinding(meta.lastBoundUid, user.uid) === 'mismatch') {
      activeUser = user;
      accountBlocked = true;
      teardownUser();
      patchCloudSyncStatus({
        status: 'error',
        userEmail: user.email,
        userUid: user.uid,
        lastSyncedAt: meta.lastSyncedAt,
        errorMessage: ACCOUNT_MISMATCH_MESSAGE,
        accountMismatch: true,
      });
      return;
    }

    accountBlocked = false;
    recordBoundUid(user.uid);
    activeUser = user;
    if (prevUid === user.uid && unsubSnapshot) return;
    teardownUser();
    patchCloudSyncStatus({
      status: isBrowserOnline() ? 'syncing' : 'offline',
      userEmail: user.email,
      userUid: user.uid,
      lastSyncedAt: meta.lastSyncedAt,
      errorMessage: null,
      accountMismatch: false,
    });
    const firestore = getFirebaseDb();
    if (firestore) {
      void runSyncCycle().finally(() => {
        if (activeUser?.uid === user.uid && !accountBlocked && !unsubSnapshot) {
          unsubSnapshot = attachCloudRealtimeListeners(
            firestore,
            user.uid,
            handleSyncError,
            scheduleDebouncedPush,
          );
        }
      });
    }
  });

  const onOnline = () => {
    if (!activeUser || accountBlocked) return;
    void runSyncCycle();
  };
  const onOffline = () => {
    if (!activeUser || accountBlocked) return;
    patchCloudSyncStatus({ status: 'offline', errorMessage: null });
  };
  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      flushPendingPush();
    } else if (
      document.visibilityState === 'visible' &&
      activeUser &&
      !accountBlocked &&
      isBrowserOnline() &&
      pendingPush
    ) {
      void runSyncCycle();
    }
  };
  const onPageHide = () => {
    flushPendingPush();
  };

  let pauseDisposed = false;
  let pauseHandle: PluginListenerHandle | null = null;
  if (Capacitor.isNativePlatform()) {
    void CapacitorApp.addListener('pause', () => {
      flushPendingPush();
    })
      .then((handle) => {
        if (pauseDisposed) {
          void handle.remove();
          return;
        }
        pauseHandle = handle;
      })
      .catch(() => {});
  }

  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  window.addEventListener('pagehide', onPageHide);
  document.addEventListener('visibilitychange', onVisibilityChange);

  return () => {
    pauseDisposed = true;
    if (pauseHandle) {
      void pauseHandle.remove();
      pauseHandle = null;
    }
    teardownUser();
    unsubAuth();
    unsubHandlers();
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
    window.removeEventListener('pagehide', onPageHide);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    engineInitialized = false;
  };
}

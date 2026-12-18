import { getFirebaseDb, isCloudConfigured } from '../lib/firebase.ts';
import { subscribeAuthState, type CloudUser } from './cloud-auth.ts';
import { runSmartMergeSync, translateFirestoreError } from './cloud-firestore-io.ts';
import { attachCloudRealtimeListeners } from './cloud-realtime.ts';
import { loadLocalSyncMeta } from './cloud-sync-meta.ts';
import { patchCloudSyncStatus } from './cloud-sync-status.ts';
import { registerCloudSyncHandlers } from './cloud-sync-trigger.ts';

const PUSH_DEBOUNCE_MS = 650;

function isBrowserOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

let engineInitialized = false;

export function initCloudSyncEngine(): () => void {
  if (!isCloudConfigured()) {
    patchCloudSyncStatus({ status: 'disabled', userEmail: null, userUid: null, errorMessage: null });
    return () => {};
  }
  if (engineInitialized) return () => {};
  engineInitialized = true;

  let activeUser: CloudUser | null = null;
  let unsubSnapshot: (() => void) | null = null;
  let pushTimer: number | null = null;
  let syncInFlight: Promise<void> | null = null;
  let pendingPush = false;

  const handleSyncError = (err: unknown) => {
    if (!activeUser) return;
    if (!isBrowserOnline()) {
      pendingPush = true;
      patchCloudSyncStatus({ status: 'offline', errorMessage: null });
      return;
    }
    patchCloudSyncStatus({ status: 'error', errorMessage: translateFirestoreError(err) });
  };

  const runSyncCycle = async (): Promise<void> => {
    if (!activeUser) return;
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
    patchCloudSyncStatus({ status: 'syncing', errorMessage: null });
    const uid = activeUser.uid;

    syncInFlight = runSmartMergeSync(firestore, uid)
      .then((ts) => {
        if (activeUser?.uid !== uid) return;
        patchCloudSyncStatus({ status: 'synced', lastSyncedAt: ts, errorMessage: null });
      })
      .catch(handleSyncError)
      .finally(() => {
        syncInFlight = null;
        if (pendingPush && activeUser && isBrowserOnline()) scheduleDebouncedPush();
      });

    return syncInFlight;
  };

  const scheduleDebouncedPush = () => {
    if (!activeUser) return;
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
      teardownUser();
      patchCloudSyncStatus({
        status: 'signed_out',
        userEmail: null,
        userUid: null,
        lastSyncedAt: loadLocalSyncMeta().lastSyncedAt,
        errorMessage: null,
      });
      return;
    }
    activeUser = user;
    if (prevUid === user.uid && unsubSnapshot) return;
    teardownUser();
    patchCloudSyncStatus({
      status: isBrowserOnline() ? 'syncing' : 'offline',
      userEmail: user.email,
      userUid: user.uid,
      lastSyncedAt: loadLocalSyncMeta().lastSyncedAt,
      errorMessage: null,
    });
    const firestore = getFirebaseDb();
    if (firestore) {
      void runSyncCycle().finally(() => {
        if (activeUser?.uid === user.uid && !unsubSnapshot) {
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
    if (!activeUser) return;
    void runSyncCycle();
  };
  const onOffline = () => {
    if (!activeUser) return;
    patchCloudSyncStatus({ status: 'offline', errorMessage: null });
  };
  const onVisible = () => {
    if (document.visibilityState === 'visible' && activeUser && isBrowserOnline() && pendingPush) {
      void runSyncCycle();
    }
  };

  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  document.addEventListener('visibilitychange', onVisible);

  return () => {
    teardownUser();
    unsubAuth();
    unsubHandlers();
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
    document.removeEventListener('visibilitychange', onVisible);
    engineInitialized = false;
  };
}

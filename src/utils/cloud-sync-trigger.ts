type PushScheduler = () => void;
type ManualSyncHandler = () => Promise<void>;

let registeredPushScheduler: PushScheduler | null = null;
let registeredManualSync: ManualSyncHandler | null = null;
let echoGuardDepth = 0;

export function registerCloudSyncHandlers(
  pushScheduler: PushScheduler,
  manualSync: ManualSyncHandler,
): () => void {
  registeredPushScheduler = pushScheduler;
  registeredManualSync = manualSync;
  return () => {
    if (registeredPushScheduler === pushScheduler) registeredPushScheduler = null;
    if (registeredManualSync === manualSync) registeredManualSync = null;
  };
}

export async function runWithCloudEchoGuard<T>(fn: () => Promise<T> | T): Promise<T> {
  echoGuardDepth += 1;
  try {
    return await fn();
  } finally {
    echoGuardDepth = Math.max(0, echoGuardDepth - 1);
  }
}

export function isCloudEchoGuardActive(): boolean {
  return echoGuardDepth > 0;
}

export function scheduleCloudPush(): void {
  if (echoGuardDepth > 0) return;
  registeredPushScheduler?.();
}

export async function triggerManualCloudSync(): Promise<void> {
  if (registeredManualSync) {
    await registeredManualSync();
  }
}

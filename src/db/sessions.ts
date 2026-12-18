import { markSessionDeletedInMeta } from '../utils/cloud-sync-meta';
import { scheduleCloudPush } from '../utils/cloud-sync-trigger';
import { db } from './database';

export async function deleteSessionSafely(sessionId: number): Promise<void> {
  const existing = await db.sessions.get(sessionId);
  await db.sessions.delete(sessionId);
  if (existing) {
    markSessionDeletedInMeta(existing);
    scheduleCloudPush();
  }
}

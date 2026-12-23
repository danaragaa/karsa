import { db } from '../db/database.ts';
import type { ErrorBankItem, QuestionPackage, QuizSessionRecord } from '../types/snbt';
import { applyCloudAtomicState } from './atomic-habits-store.ts';
import type { CloudAtomicDoc, CloudLearningPathDoc, MergePlan } from './cloud-merge.ts';
import { updateLocalSyncMeta } from './cloud-sync-meta.ts';
import { runWithCloudEchoGuard } from './cloud-sync-trigger.ts';
import { applyCloudLearningPathState } from './learning-path-store.ts';

export interface ApplyRemotePlansInput {
  pkgPlan: MergePlan<QuestionPackage>;
  sessionPlan: MergePlan<Omit<QuizSessionRecord, 'id'>>;
  errorPlan: MergePlan<ErrorBankItem>;
  sessionsByCloudId: Map<string, QuizSessionRecord>;
  atomicDoc?: CloudAtomicDoc | null;
  learningPathDoc?: CloudLearningPathDoc | null;
}

export async function applyRemotePlansToLocal(params: ApplyRemotePlansInput): Promise<boolean> {
  const { pkgPlan, sessionPlan, errorPlan, sessionsByCloudId, atomicDoc, learningPathDoc } = params;
  const hasDbChanges =
    pkgPlan.toUpsertLocal.length > 0 ||
    pkgPlan.toDeleteLocal.length > 0 ||
    sessionPlan.toUpsertLocal.length > 0 ||
    sessionPlan.toDeleteLocal.length > 0 ||
    errorPlan.toUpsertLocal.length > 0 ||
    errorPlan.toDeleteLocal.length > 0;

  let changedAny = Boolean(atomicDoc || learningPathDoc);

  await runWithCloudEchoGuard(async () => {
    if (atomicDoc) {
      applyCloudAtomicState(atomicDoc);
    }
    if (learningPathDoc) {
      applyCloudLearningPathState(learningPathDoc);
    }

    if (hasDbChanges) {
      await db.transaction('rw', db.packages, db.sessions, db.errorBank, db.activeDrafts, async () => {
        if (pkgPlan.toUpsertLocal.length > 0) {
          await db.packages.bulkPut(pkgPlan.toUpsertLocal.map((e) => e.data!));
        }

        if (pkgPlan.toDeleteLocal.length > 0) {
          const allPkgIds = new Set((await db.packages.toArray()).map((p) => p.id));
          for (const tomb of pkgPlan.toDeleteLocal) {
            if (allPkgIds.has(tomb.key) && allPkgIds.size > 1) {
              await db.packages.delete(tomb.key);
              await db.activeDrafts.where('packageId').equals(tomb.key).delete();
              allPkgIds.delete(tomb.key);
            }
          }
        }

        for (const env of sessionPlan.toUpsertLocal) {
          const existing = sessionsByCloudId.get(env.key);
          if (existing?.id !== undefined) {
            await db.sessions.put({ ...env.data!, id: existing.id });
          } else {
            await db.sessions.add(env.data!);
          }
        }
        for (const tomb of sessionPlan.toDeleteLocal) {
          const existing = sessionsByCloudId.get(tomb.key);
          if (existing?.id !== undefined) {
            await db.sessions.delete(existing.id);
          }
        }

        if (errorPlan.toUpsertLocal.length > 0) {
          await db.errorBank.bulkPut(errorPlan.toUpsertLocal.map((e) => e.data!));
        }
        if (errorPlan.toDeleteLocal.length > 0) {
          await db.errorBank.bulkDelete(errorPlan.toDeleteLocal.map((e) => e.key));
        }
      });

      updateLocalSyncMeta((meta) => {
        for (const e of pkgPlan.toUpsertLocal) {
          meta.packages[e.key] = e.updatedAt;
          delete meta.deletedPackages[e.key];
        }
        for (const t of pkgPlan.toDeleteLocal) {
          delete meta.packages[t.key];
          meta.deletedPackages[t.key] = t.deletedAt ?? t.updatedAt;
        }
        for (const e of sessionPlan.toUpsertLocal) {
          meta.sessions[e.key] = e.updatedAt;
          delete meta.deletedSessions[e.key];
        }
        for (const t of sessionPlan.toDeleteLocal) {
          delete meta.sessions[t.key];
          const existing = sessionsByCloudId.get(t.key);
          if (existing) {
            meta.deletedSessions[t.key] = {
              packageId: existing.packageId,
              completedAt: existing.completedAt,
              mode: existing.mode,
              deletedAt: t.deletedAt ?? t.updatedAt,
            };
          }
        }
        for (const e of errorPlan.toUpsertLocal) {
          meta.errorBank[e.key] = e.updatedAt;
          delete meta.deletedErrorBank[e.key];
        }
        for (const t of errorPlan.toDeleteLocal) {
          delete meta.errorBank[t.key];
          meta.deletedErrorBank[t.key] = t.deletedAt ?? t.updatedAt;
        }
      });
      changedAny = true;
    }
  });

  if (changedAny && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('karsa:cloud-updated'));
    if (hasDbChanges) window.dispatchEvent(new CustomEvent('karsa:data-restored'));
  }
  return changedAny;
}

import { db } from './database';
import {
  ACTIVE_TRYOUT_WORKSPACE_ID,
  type TryoutDifficulty,
  type TryoutPresetId,
  type TryoutWorkspaceRecord,
} from '../types/tryout';
import { createEmptyWorkspace, TRYOUT_PRESETS } from '../utils/tryout-presets';
import { normalizeTryoutWorkspace } from '../utils/subtest-code';

function isValidWorkspaceShape(record: unknown): record is TryoutWorkspaceRecord {
  if (!record || typeof record !== 'object') return false;
  const candidate = record as Partial<TryoutWorkspaceRecord>;
  if (candidate.preset !== 'full_195' && candidate.preset !== 'half_97') return false;
  if (!Array.isArray(candidate.slots) || candidate.slots.length !== 7) return false;
  return candidate.slots.every(
    (slot) =>
      slot &&
      typeof slot.targetCount === 'number' &&
      Array.isArray(slot.questions) &&
      Array.isArray(slot.passages),
  );
}

export async function getActiveWorkspace(): Promise<TryoutWorkspaceRecord> {
  const existing = await db.tryoutWorkspaces.get(ACTIVE_TRYOUT_WORKSPACE_ID);
  if (isValidWorkspaceShape(existing)) {
    return normalizeTryoutWorkspace(existing);
  }
  const fresh = createEmptyWorkspace('full_195', 'utbk');
  await db.tryoutWorkspaces.put(fresh);
  return fresh;
}

export async function saveTryoutWorkspace(
  workspace: TryoutWorkspaceRecord,
): Promise<TryoutWorkspaceRecord> {
  const base = normalizeTryoutWorkspace(workspace);
  const normalized: TryoutWorkspaceRecord = {
    ...base,
    id: base.id || ACTIVE_TRYOUT_WORKSPACE_ID,
    preset: base.preset in TRYOUT_PRESETS ? base.preset : 'full_195',
    updatedAt: new Date().toISOString(),
  };
  await db.tryoutWorkspaces.put(normalized);
  return normalized;
}

export async function resetTryoutWorkspace(
  preset: TryoutPresetId = 'full_195',
  difficulty: TryoutDifficulty = 'utbk',
): Promise<TryoutWorkspaceRecord> {
  const fresh = createEmptyWorkspace(preset, difficulty);
  await db.tryoutWorkspaces.put(fresh);
  return fresh;
}

export async function deleteTryoutWorkspace(
  id: string = ACTIVE_TRYOUT_WORKSPACE_ID,
): Promise<void> {
  await db.tryoutWorkspaces.delete(id);
}

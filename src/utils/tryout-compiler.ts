import type { Passage, Question, QuestionPackage, SubtestSection } from '../types/snbt';
import type { TryoutWorkspaceRecord } from '../types/tryout.ts';
import { validateNormalizedPackageObject } from './package-validator.ts';
import { formatValidationIssueHuman } from './package-normalizer.ts';
import { normalizeSubtestCode, normalizeSubtestSectionName } from './subtest-code.ts';
import { calculateSlotCompiledDuration } from './tryout-presets.ts';

function cleanId(raw: string): string {
  const cleaned = raw.replace(/[^a-z0-9_-]/gi, '').toLowerCase();
  return cleaned || 'x';
}

export type CompileTryoutResult =
  | { ok: true; pkg: QuestionPackage }
  | { ok: false; error: string };

export function compileTryoutPackage(
  workspace: TryoutWorkspaceRecord,
  seedSuffix?: string,
): CompileTryoutResult {
  const filledSlots = workspace.slots.filter((s) => s.questions.length > 0);
  const totalSelected = filledSlots.reduce(
    (sum, s) => sum + Math.min(s.questions.length, s.targetCount),
    0,
  );
  if (totalSelected === 0) {
    return {
      ok: false,
      error: 'Minimal isi 1 soal terlebih dahulu sebelum memulai Try Out.',
    };
  }

  const targetTotal = workspace.slots.reduce((sum, s) => sum + s.targetCount, 0);
  const isPartial = filledSlots.length < workspace.slots.length || totalSelected < targetTotal;

  const seed = cleanId(seedSuffix || Date.now().toString(36).slice(-5));
  const presetTag = workspace.preset === 'full_195' ? 'full195' : 'half97';
  const packageId = `to-${presetTag}-${seed}`;

  const compiledPassages: Passage[] = [];
  const compiledSubtests: SubtestSection[] = [];

  for (const slot of filledSlots) {
    const slotCode = normalizeSubtestCode(slot.subtest) ?? slot.subtest;
    const codeLower = slotCode.toLowerCase();
    const slotPassageMap = new Map(slot.passages.map((p) => [p.id, p]));
    const oldToNewPassageId = new Map<string, string>();
    let passageCounter = 0;

    const selectedQuestions = slot.questions.slice(0, slot.targetCount);
    const compiledQuestions: Question[] = selectedQuestions.map((q, idx) => {
      let newPassageId: string | undefined;
      if (q.passageId) {
        const existingMapped = oldToNewPassageId.get(q.passageId);
        if (existingMapped) {
          newPassageId = existingMapped;
        } else {
          const original = slotPassageMap.get(q.passageId);
          if (original) {
            passageCounter += 1;
            newPassageId = `${packageId}-${codeLower}-p${passageCounter}`;
            oldToNewPassageId.set(q.passageId, newPassageId);
            compiledPassages.push({ ...original, id: newPassageId });
          }
        }
      }

      const cloned: Question = {
        ...q,
        id: `${packageId}-${codeLower}-q${idx + 1}`,
        subtest: slotCode,
      };
      if (newPassageId) cloned.passageId = newPassageId;
      else if (q.passageId) cloned.passageId = q.passageId;
      else delete cloned.passageId;
      return cloned;
    });

    compiledSubtests.push({
      code: slotCode,
      name: normalizeSubtestSectionName(slotCode, slot.name),
      durationSeconds: calculateSlotCompiledDuration(slot, compiledQuestions.length),
      questions: compiledQuestions,
    });
  }

  const totalMinutes = Math.round(
    compiledSubtests.reduce((sum, s) => sum + s.durationSeconds, 0) / 60,
  );
  const diffLabel = workspace.difficulty === 'hots' ? 'Hard +1' : 'Standar UTBK';
  const pkg: QuestionPackage = {
    id: packageId,
    title: workspace.title.trim() || `Try Out SNBT ${totalMinutes} Menit`,
    description: isPartial
      ? `Simulasi parsial (${totalSelected}/${targetTotal} soal · estimasi acuan 2026 · ${diffLabel})`
      : `Paket rakitan ${workspace.preset === 'full_195' ? '160 soal · 195 menit' : '80 soal · 97,5 menit'} (${diffLabel})`,
    version: '1.2.0',
    createdAt: new Date().toISOString(),
    passages: compiledPassages,
    subtests: compiledSubtests,
  };

  const validation = validateNormalizedPackageObject(pkg);
  if (!validation.ok) {
    const first = validation.errors[0];
    return {
      ok: false,
      error: first
        ? `Validasi paket gagal (${formatValidationIssueHuman(first)})`
        : 'Validasi paket gagal',
    };
  }

  return { ok: true, pkg: validation.pkg };
}

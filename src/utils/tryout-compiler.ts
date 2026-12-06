import type { Passage, Question, QuestionPackage, SubtestSection } from '../types/snbt';
import type { TryoutWorkspaceRecord } from '../types/tryout.ts';
import { parseAndValidatePackageJson } from './package-validator.ts';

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
  const incomplete = workspace.slots.filter((s) => s.questions.length < s.targetCount);
  if (incomplete.length > 0) {
    const names = incomplete
      .map((s) => `${s.subtest} (${s.questions.length}/${s.targetCount})`)
      .join(', ');
    return { ok: false, error: `Slot belum lengkap: ${names}` };
  }

  const seed = cleanId(seedSuffix || Date.now().toString(36).slice(-5));
  const presetTag = workspace.preset === 'full_195' ? 'full195' : 'half97';
  const packageId = `to-${presetTag}-${seed}`;

  const compiledPassages: Passage[] = [];
  const compiledSubtests: SubtestSection[] = [];

  for (const slot of workspace.slots) {
    const codeLower = slot.subtest.toLowerCase();
    const slotPassageMap = new Map(slot.passages.map((p) => [p.id, p]));
    const oldToNewPassageId = new Map<string, string>();
    let passageCounter = 0;

    const compiledQuestions: Question[] = slot.questions
      .slice(0, slot.targetCount)
      .map((q, idx) => {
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
          subtest: slot.subtest,
        };
        if (newPassageId) cloned.passageId = newPassageId;
        else if (q.passageId) cloned.passageId = q.passageId;
        else delete cloned.passageId;
        return cloned;
      });

    compiledSubtests.push({
      code: slot.subtest,
      name: slot.name,
      durationSeconds: slot.durationSeconds,
      questions: compiledQuestions,
    });
  }

  const totalMinutes = Math.round(
    compiledSubtests.reduce((sum, s) => sum + s.durationSeconds, 0) / 60,
  );
  const pkg: QuestionPackage = {
    id: packageId,
    title: workspace.title.trim() || `Try Out SNBT ${totalMinutes} Menit`,
    description: `Paket rakitan ${workspace.preset === 'full_195' ? '160 soal · 195 menit' : '80 soal · 97,5 menit'} (${workspace.difficulty === 'hots' ? 'Hard +1' : 'Standar UTBK'})`,
    version: '1.2.0',
    createdAt: new Date().toISOString(),
    passages: compiledPassages,
    subtests: compiledSubtests,
  };

  const validation = parseAndValidatePackageJson(JSON.stringify(pkg));
  if (!validation.ok) {
    const first = validation.errors[0];
    return {
      ok: false,
      error: first
        ? `Validasi paket gagal (${first.path}): ${first.message}`
        : 'Validasi paket gagal',
    };
  }

  return { ok: true, pkg: validation.pkg };
}

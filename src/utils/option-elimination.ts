import type { SingleChoiceQuestion } from '../types/snbt';

export type OptionKey = SingleChoiceQuestion['options'][number]['key'];
export type EliminatedOptionsMap = Record<string, OptionKey[]>;

export function toggleEliminatedOption(
  map: EliminatedOptionsMap,
  questionId: string,
  key: OptionKey,
): { nextMap: EliminatedOptionsMap; isNowEliminated: boolean } {
  const current = map[questionId] ?? [];
  if (current.includes(key)) {
    const remaining = current.filter((k) => k !== key);
    const nextMap = { ...map };
    if (remaining.length > 0) nextMap[questionId] = remaining;
    else delete nextMap[questionId];
    return { nextMap, isNowEliminated: false };
  }
  return {
    nextMap: { ...map, [questionId]: [...current, key] },
    isNowEliminated: true,
  };
}

export function clearEliminatedOption(
  map: EliminatedOptionsMap,
  questionId: string,
  key: OptionKey,
): EliminatedOptionsMap {
  const current = map[questionId];
  if (!current || !current.includes(key)) return map;
  const remaining = current.filter((k) => k !== key);
  const nextMap = { ...map };
  if (remaining.length > 0) nextMap[questionId] = remaining;
  else delete nextMap[questionId];
  return nextMap;
}

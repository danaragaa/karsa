const FLAG_STORAGE_PREFIX = 'karsa:practice-flags:';

export function toggleFlaggedMap(
  current: Record<string, boolean>,
  questionId: string,
): Record<string, boolean> {
  const next = { ...current };
  if (next[questionId]) {
    delete next[questionId];
  } else {
    next[questionId] = true;
  }
  return next;
}

export function flaggedMapToIds(map: Record<string, boolean>): string[] {
  return Object.entries(map)
    .filter(([, flagged]) => Boolean(flagged))
    .map(([id]) => id);
}

export function flaggedIdsToMap(ids: readonly string[]): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const id of ids) {
    if (id) map[id] = true;
  }
  return map;
}

export function countFlaggedQuestions(
  questionIds: readonly string[],
  map: Record<string, boolean>,
): number {
  let count = 0;
  for (const id of questionIds) {
    if (map[id]) count += 1;
  }
  return count;
}

export function loadPracticeFlags(sessionKey: string): Record<string, boolean> {
  if (!sessionKey || typeof sessionStorage === 'undefined') return {};
  try {
    const raw = sessionStorage.getItem(`${FLAG_STORAGE_PREFIX}${sessionKey}`);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? flaggedIdsToMap(parsed.filter((v): v is string => typeof v === 'string'))
      : {};
  } catch {
    return {};
  }
}

export function savePracticeFlags(
  sessionKey: string,
  map: Record<string, boolean>,
): void {
  if (!sessionKey || typeof sessionStorage === 'undefined') return;
  try {
    const ids = flaggedMapToIds(map);
    if (ids.length === 0) {
      sessionStorage.removeItem(`${FLAG_STORAGE_PREFIX}${sessionKey}`);
    } else {
      sessionStorage.setItem(`${FLAG_STORAGE_PREFIX}${sessionKey}`, JSON.stringify(ids));
    }
  } catch {
    // Ignore storage quota errors in restricted WebView environments.
  }
}

export function clearPracticeFlags(sessionKey: string): void {
  if (!sessionKey || typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(`${FLAG_STORAGE_PREFIX}${sessionKey}`);
  } catch {
    // Ignore storage errors.
  }
}

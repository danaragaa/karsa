export type ErrorNoteMap = Record<string, string>;
export const ERROR_NOTE_MAX_LENGTH = 180;
const STORAGE_KEY = 'karsa:error-notes:v1';

export function normalizeErrorNotes(value: unknown): ErrorNoteMap {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const notes: ErrorNoteMap = {};
  for (const [questionId, rawNote] of Object.entries(value)) {
    if (typeof rawNote !== 'string' || !questionId.trim()) continue;
    const note = rawNote.trim().slice(0, ERROR_NOTE_MAX_LENGTH);
    if (note) notes[questionId] = note;
  }
  return notes;
}

export function getAllErrorNotes(): ErrorNoteMap {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? normalizeErrorNotes(JSON.parse(stored)) : {};
  } catch {
    return {};
  }
}

function storeNotes(notes: ErrorNoteMap) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Catatan belajar tetap opsional bila penyimpanan browser penuh.
  }
}

export function getErrorNote(questionId: string): string {
  return getAllErrorNotes()[questionId] ?? '';
}

export function saveErrorNote(questionId: string, value: string): void {
  const notes = getAllErrorNotes();
  const note = value.trim().slice(0, ERROR_NOTE_MAX_LENGTH);
  if (note) notes[questionId] = note;
  else delete notes[questionId];
  storeNotes(notes);
}

export function deleteErrorNote(questionId: string): void {
  const notes = getAllErrorNotes();
  delete notes[questionId];
  storeNotes(notes);
}

export function mergeErrorNotes(incoming: unknown, replace = false): void {
  storeNotes({ ...(replace ? {} : getAllErrorNotes()), ...normalizeErrorNotes(incoming) });
}

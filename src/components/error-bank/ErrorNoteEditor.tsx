import { useState } from 'react';
import { ERROR_NOTE_MAX_LENGTH, getErrorNote, saveErrorNote } from '../../utils/error-notes-storage';

interface ErrorNoteEditorProps {
  questionId: string;
}

export function ErrorNoteEditor({ questionId }: ErrorNoteEditorProps) {
  const [note, setNote] = useState(() => getErrorNote(questionId));

  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-(--text-primary)">Catatan pengingat (opsional)</span>
      <textarea
        value={note}
        maxLength={ERROR_NOTE_MAX_LENGTH}
        onChange={(event) => {
          setNote(event.target.value);
          saveErrorNote(questionId, event.target.value);
        }}
        placeholder="Tulis pengingat singkat agar kesalahan ini tidak terulang..."
        rows={2}
        className="reading-surface w-full min-h-11 rounded-2xl px-3 py-2.5 text-sm leading-relaxed text-(--text-primary) placeholder:text-(--text-muted)"
      />
      <span className="text-right text-[10px] text-(--text-muted) tabular-nums">{note.length}/{ERROR_NOTE_MAX_LENGTH}</span>
    </label>
  );
}

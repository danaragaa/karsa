import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Link2, StickyNote } from 'lucide-react';
import { isValidHttpUrl } from '../../utils/learning-path-store';

interface LearningItemNoteAndLinkProps {
  itemId: string;
  initialNote: string;
  initialLink: string;
  onSaveNote: (itemId: string, text: string) => void;
  onSaveLink: (itemId: string, url: string) => { ok: true } | { ok: false; error: string };
}

export function LearningItemNoteAndLink({
  itemId,
  initialNote,
  initialLink,
  onSaveNote,
  onSaveLink,
}: LearningItemNoteAndLinkProps) {
  const [note, setNote] = useState(initialNote);
  const [linkDraft, setLinkDraft] = useState(initialLink);
  const [noteSaved, setNoteSaved] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [linkError, setLinkError] = useState<string | null>(null);
  const [linkSaved, setLinkSaved] = useState(false);

  const timerRef = useRef<number | null>(null);
  const noteRef = useRef(initialNote);
  const dirtyRef = useRef(false);
  const saveNoteRef = useRef(onSaveNote);
  useEffect(() => {
    saveNoteRef.current = onSaveNote;
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (dirtyRef.current) {
        dirtyRef.current = false;
        saveNoteRef.current(itemId, noteRef.current);
      }
    };
  }, [itemId]);

  const handleNoteChange = (value: string) => {
    setNote(value);
    noteRef.current = value;
    dirtyRef.current = true;
    setNoteSaved('saving');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      dirtyRef.current = false;
      saveNoteRef.current(itemId, noteRef.current);
      setNoteSaved('saved');
    }, 500);
  };

  const handleSaveLink = () => {
    const res = onSaveLink(itemId, linkDraft);
    if (!res.ok) {
      setLinkError(res.error);
      setLinkSaved(false);
      return;
    }
    setLinkError(null);
    setLinkSaved(true);
    window.setTimeout(() => setLinkSaved(false), 1800);
  };

  const savedValidUrl = isValidHttpUrl(linkDraft) ? linkDraft.trim() : '';

  return (
    <>
      <section className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="feynman-note"
            className="text-xs font-bold text-(--text-primary) inline-flex items-center gap-1.5"
          >
            <StickyNote size={14} className="text-(--accent-primary)" />
            <span>Catatan Feynman (1–3 kalimat)</span>
          </label>
          <span className="text-[11px] text-(--text-muted)">
            {noteSaved === 'saving' ? 'Menyimpan...' : noteSaved === 'saved' ? 'Tersimpan' : 'Auto-save'}
          </span>
        </div>
        <textarea
          id="feynman-note"
          rows={3}
          maxLength={600}
          value={note}
          onChange={(e) => handleNoteChange(e.target.value)}
          placeholder="Jelaskan inti konsep ini dengan bahasamu sendiri..."
          className="allow-select clay-inset w-full p-3 text-sm leading-relaxed text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none"
        />
      </section>

      <section className="space-y-2">
        <label
          htmlFor="custom-video-link"
          className="text-xs font-bold text-(--text-primary) inline-flex items-center gap-1.5"
        >
          <Link2 size={14} className="text-(--accent-primary)" />
          <span>Tautan Video Pribadi (opsional)</span>
        </label>
        <div className="flex gap-2">
          <input
            id="custom-video-link"
            type="url"
            value={linkDraft}
            onChange={(e) => {
              setLinkDraft(e.target.value);
              setLinkError(null);
            }}
            placeholder="https://youtube.com/watch?v=..."
            className="allow-select clay-inset flex-1 min-w-0 min-h-11 px-3 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSaveLink}
            className="clay-btn min-h-11 px-3.5 rounded-2xl text-xs font-bold text-(--accent-primary) shrink-0"
          >
            {linkSaved ? 'Disimpan' : 'Simpan'}
          </button>
        </div>
        {linkError && <p className="text-xs text-(--fb-wrong-text)">{linkError}</p>}
        {savedValidUrl && (
          <a
            href={savedValidUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="clay-btn min-h-11 px-4 rounded-2xl text-xs font-bold text-(--text-primary) inline-flex items-center justify-center gap-2 w-full"
          >
            <ExternalLink size={14} strokeWidth={2} />
            <span>Buka Video di Tab Baru</span>
          </a>
        )}
      </section>
    </>
  );
}

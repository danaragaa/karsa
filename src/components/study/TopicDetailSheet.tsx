import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Sparkles, StickyNote, X } from 'lucide-react';
import { TIER_META } from '../../data/syllabus';
import type {
  SyllabusTopic,
  TopicMasteryStatus,
  TopicProgressRecord,
} from '../../types/study';
import { TopicContentBlocks } from './TopicContentBlocks';
import { WorkedExampleCard } from './WorkedExampleCard';

interface TopicDetailSheetProps {
  topic: SyllabusTopic;
  progress?: TopicProgressRecord;
  onStatusChange: (topicId: string, status: TopicMasteryStatus) => Promise<void>;
  onSaveNotes: (topicId: string, notes: string) => Promise<void>;
  onClose: () => void;
}

const STATUS_OPTIONS: readonly { value: TopicMasteryStatus; label: string }[] = [
  { value: 'belum', label: 'Belum' },
  { value: 'paham', label: 'Paham' },
  { value: 'lulus', label: 'Lulus' },
];

export function TopicDetailSheet({
  topic,
  progress,
  onStatusChange,
  onSaveNotes,
  onClose,
}: TopicDetailSheetProps) {
  const navigate = useNavigate();
  const initialNotes = progress?.personalNotes ?? '';
  const currentStatus: TopicMasteryStatus = progress?.status ?? 'belum';
  const [notes, setNotes] = useState(initialNotes);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>(
    initialNotes.trim().length > 0 ? 'saved' : 'idle',
  );

  const notesRef = useRef(initialNotes);
  const dirtyRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const topicIdRef = useRef(topic.id);
  const onSaveNotesRef = useRef(onSaveNotes);

  useEffect(() => {
    topicIdRef.current = topic.id;
    onSaveNotesRef.current = onSaveNotes;
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (dirtyRef.current) {
        dirtyRef.current = false;
        void onSaveNotesRef.current(topicIdRef.current, notesRef.current);
      }
    };
  }, []);

  const flushNotes = async (): Promise<void> => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!dirtyRef.current) return;
    dirtyRef.current = false;
    setSaveState('saving');
    await onSaveNotesRef.current(topicIdRef.current, notesRef.current);
    if (mountedRef.current && !dirtyRef.current) {
      setSaveState('saved');
    }
  };

  const handleNotesChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = event.target.value;
    notesRef.current = nextValue;
    dirtyRef.current = true;
    setNotes(nextValue);
    setSaveState('saving');

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (!dirtyRef.current) return;
      dirtyRef.current = false;
      void onSaveNotesRef.current(topicIdRef.current, notesRef.current).then(() => {
        if (mountedRef.current && !dirtyRef.current) {
          setSaveState('saved');
        }
      });
    }, 600);
  };

  const handleRequestClose = () => {
    void flushNotes();
    onClose();
  };

  const handleGenerateTopic = async () => {
    await flushNotes();
    navigate(`/generate?topicId=${encodeURIComponent(topic.id)}`);
  };

  const getStatusClass = (value: TopicMasteryStatus) => {
    if (currentStatus !== value) return 'clay-btn text-[#1D2042]';
    if (value === 'lulus') return 'clay-feedback-correct rounded-2xl';
    if (value === 'paham') return 'clay-feedback-doubt rounded-2xl';
    return 'clay-option-selected rounded-2xl text-[#1D2042]';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detail materi ${topic.title}`}
      onClick={handleRequestClose}
      className="fixed inset-0 z-50 bg-black/50 karsa-scrim flex items-end justify-center lg:items-center lg:justify-center lg:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="sheet-surface karsa-sheet rounded-t-[28px] w-full max-w-md max-h-[90dvh] flex flex-col lg:rounded-3xl lg:max-w-2xl lg:max-h-[85vh]"
      >
        <div
          aria-hidden="true"
          className="w-9 h-1 rounded-full bg-[#7B84A6]/35 mx-auto mt-3 mb-1 shrink-0 lg:hidden"
        />
        <header className="px-5 pt-2 pb-3 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0 flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span className="clay-inset px-2.5 py-0.5 text-xs font-semibold text-[#1D2042]">
                {topic.subtest}
              </span>
              <span className="text-xs font-medium text-[#7B84A6]">
                {TIER_META[topic.tier].label}
              </span>
            </div>
            <h2 className="text-base font-semibold leading-snug text-[#1D2042]">
              {topic.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleRequestClose}
            aria-label="Tutup detail materi"
            className="clay-btn min-h-11 min-w-11 rounded-full flex items-center justify-center text-[#1D2042] shrink-0"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </header>

        <div className="px-5 pt-1 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:pb-6 overflow-y-auto flex flex-col gap-4">
          <section className="flex flex-col gap-2" aria-label="Status penguasaan">
            <p className="text-xs font-semibold text-[#7B84A6]">Status Penguasaan</p>
            <div className="grid grid-cols-3 gap-2">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => void onStatusChange(topic.id, opt.value)}
                  aria-pressed={currentStatus === opt.value}
                  className={`py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 ${getStatusClass(opt.value)}`}
                >
                  {opt.value === 'lulus' && currentStatus === 'lulus' && (
                    <CheckCircle2 size={14} strokeWidth={2} />
                  )}
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          <TopicContentBlocks topic={topic} />

          {topic.workedExample && (
            <WorkedExampleCard key={topic.id} example={topic.workedExample} />
          )}

          <button
            type="button"
            onClick={() => void handleGenerateTopic()}
            className="clay-accent w-full py-3 px-4 text-sm font-semibold text-white flex items-center justify-center gap-2"
          >
            <Sparkles size={16} strokeWidth={1.75} />
            Buat Soal Topik Ini
          </button>

          <section className="flex flex-col gap-2" aria-label="Catatan pribadi">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="topic-personal-notes"
                className="text-xs font-semibold text-[#1D2042] flex items-center gap-1.5"
              >
                <StickyNote size={14} strokeWidth={1.75} className="text-[#5D6BFF]" />
                Catatan Pribadi
              </label>
              {saveState !== 'idle' && (
                <span className="text-[11px] font-medium text-[#7B84A6]">
                  {saveState === 'saving' ? 'Menyimpan...' : 'Tersimpan'}
                </span>
              )}
            </div>
            <textarea
              id="topic-personal-notes"
              rows={4}
              value={notes}
              onChange={handleNotesChange}
              onBlur={() => void flushNotes()}
              onFocus={(e) =>
                e.currentTarget.scrollIntoView({ block: 'center', behavior: 'smooth' })
              }
              placeholder="Tulis cara cepat, contoh soal, atau hal yang sering lupa di topik ini..."
              className="reading-surface w-full p-3.5 text-[15px] leading-relaxed text-[#1D2042] placeholder:text-[#7B84A6] focus:outline-none focus:ring-2 focus:ring-[#5D6BFF]/40"
            />
          </section>
        </div>
      </div>
    </div>
  );
}

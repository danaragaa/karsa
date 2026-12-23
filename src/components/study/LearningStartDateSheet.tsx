import { useState } from 'react';
import { DEFAULT_STUDY_START_DATE } from '../../data/learning-path-schedule';
import { BottomSheet } from '../clay/BottomSheet';

interface LearningStartDateSheetProps {
  startDate: string;
  onSave: (nextDate: string) => void;
  onClose: () => void;
}

export function LearningStartDateSheet({
  startDate,
  onSave,
  onClose,
}: LearningStartDateSheetProps) {
  const [draft, setDraft] = useState(startDate);

  return (
    <BottomSheet
      ariaLabel="Atur Tanggal Mulai Belajar"
      title="Tanggal Mulai Belajar"
      subtitle="Menggeser jangkar Minggu 1 – Minggu 15–H secara otomatis"
      desktopSize="sm"
      onClose={onClose}
    >
      <label className="block space-y-1.5">
        <span className="text-xs font-bold text-(--text-muted)">Mulai Minggu 1</span>
        <input
          type="date"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="clay-inset w-full min-h-11 px-3.5 text-sm text-(--text-primary) focus:outline-none"
        />
      </label>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setDraft(DEFAULT_STUDY_START_DATE)}
          className="clay-btn min-h-11 px-3 rounded-2xl text-xs font-bold text-(--text-muted)"
        >
          Reset (23 Des)
        </button>
        <button
          type="button"
          onClick={() => {
            onSave(draft || DEFAULT_STUDY_START_DATE);
            onClose();
          }}
          className="clay-accent min-h-11 px-3 rounded-2xl text-xs font-bold text-white"
        >
          Simpan Tanggal
        </button>
      </div>
    </BottomSheet>
  );
}

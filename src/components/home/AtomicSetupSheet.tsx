import { useState, type FormEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_ATOMIC_PROFILE,
  type AtomicHabitsState,
  type AtomicPreferencesInput,
} from '../../utils/atomic-habits-store';
import { BottomSheet } from '../clay/BottomSheet';

interface AtomicSetupSheetProps {
  state: AtomicHabitsState;
  onSave: (prefs: AtomicPreferencesInput) => void;
  onClose: () => void;
}

export function AtomicSetupSheet({ state, onSave, onClose }: AtomicSetupSheetProps) {
  const [identityText, setIdentityText] = useState(state.identityText);
  const [habitStackCue, setHabitStackCue] = useState(state.habitStackCue);
  const [habitStackAction, setHabitStackAction] = useState(state.habitStackAction);

  const previewCue = habitStackCue.trim() || DEFAULT_ATOMIC_PROFILE.habitStackCue;
  const previewAction = habitStackAction.trim() || DEFAULT_ATOMIC_PROFILE.habitStackAction;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave({ identityText, habitStackCue, habitStackAction });
    onClose();
  };

  const handleResetDefaults = () => {
    setIdentityText(DEFAULT_ATOMIC_PROFILE.identityText);
    setHabitStackCue(DEFAULT_ATOMIC_PROFILE.habitStackCue);
    setHabitStackAction(DEFAULT_ATOMIC_PROFILE.habitStackAction);
  };

  return (
    <BottomSheet
      ariaLabel="Ubah Identitas dan Kebiasaan Atomic"
      title="Atur Identitas & Kebiasaan"
      subtitle="Rancang pemicu spesifik agar konsisten hadir minimal 2 menit setiap hari."
      desktopSize="md"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-[#1D2042]">Identitas Harian</span>
          <input
            type="text"
            maxLength={120}
            value={identityText}
            onChange={(e) => setIdentityText(e.target.value)}
            placeholder={DEFAULT_ATOMIC_PROFILE.identityText}
            className="clay-inset allow-select min-h-11 px-3.5 py-2.5 text-sm text-[#1D2042] rounded-2xl focus:outline-none focus:ring-2 focus:ring-(--accent-primary)/40"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-[#1D2042]">
            Pemicu Kebiasaan (Setelah apa?)
          </span>
          <input
            type="text"
            maxLength={120}
            value={habitStackCue}
            onChange={(e) => setHabitStackCue(e.target.value)}
            placeholder={DEFAULT_ATOMIC_PROFILE.habitStackCue}
            className="clay-inset allow-select min-h-11 px-3.5 py-2.5 text-sm text-[#1D2042] rounded-2xl focus:outline-none focus:ring-2 focus:ring-(--accent-primary)/40"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-[#1D2042]">
            Aksi 2 Menit (Aku akan…)
          </span>
          <input
            type="text"
            maxLength={120}
            value={habitStackAction}
            onChange={(e) => setHabitStackAction(e.target.value)}
            placeholder={DEFAULT_ATOMIC_PROFILE.habitStackAction}
            className="clay-inset allow-select min-h-11 px-3.5 py-2.5 text-sm text-[#1D2042] rounded-2xl focus:outline-none focus:ring-2 focus:ring-(--accent-primary)/40"
          />
        </label>

        <div className="reading-surface rounded-2xl p-3.5 flex flex-col gap-1">
          <span className="text-[11px] font-semibold text-[#7B84A6]">Pratinjau Komitmen</span>
          <p className="text-xs leading-relaxed text-[#1D2042] wrap-break-word">
            “{previewCue}, aku akan {previewAction}.”
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="clay-btn min-h-11 px-3 text-xs font-semibold text-[#1D2042] inline-flex items-center justify-center gap-1.5"
          >
            <RotateCcw size={14} strokeWidth={2} />
            Reset Default
          </button>
          <button
            type="submit"
            className="clay-accent min-h-11 px-4 text-xs sm:text-sm font-semibold text-white"
          >
            Simpan
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}

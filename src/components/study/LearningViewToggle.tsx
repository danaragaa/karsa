import { LayoutGrid, Route } from 'lucide-react';
import type { LearningViewMode } from '../../utils/learning-view-prefs';

interface LearningViewToggleProps {
  mode: LearningViewMode;
  onChange: (mode: LearningViewMode) => void;
}

export function LearningViewToggle({ mode, onChange }: LearningViewToggleProps) {
  return (
    <div
      className="clay-inset p-1 rounded-2xl inline-grid grid-cols-2 gap-1 self-end shrink-0"
      role="group"
      aria-label="Pilih tampilan materi"
    >
      <button
        type="button"
        aria-pressed={mode === 'journey'}
        onClick={() => onChange('journey')}
        className={`min-h-11 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
          mode === 'journey' ? 'clay-pill-accent text-white' : 'text-(--text-muted)'
        }`}
      >
        <Route size={14} strokeWidth={2.2} />
        <span>Perjalanan</span>
      </button>
      <button
        type="button"
        aria-pressed={mode === 'cards'}
        onClick={() => onChange('cards')}
        className={`min-h-11 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
          mode === 'cards' ? 'clay-pill-accent text-white' : 'text-(--text-muted)'
        }`}
      >
        <LayoutGrid size={14} strokeWidth={2.2} />
        <span>Kartu</span>
      </button>
    </div>
  );
}

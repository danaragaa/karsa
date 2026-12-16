import { Database, RotateCcw, Sparkles, Square } from 'lucide-react';
import type { TryoutDifficulty, TryoutPresetId, TryoutWorkspaceRecord } from '../../types/tryout';
import { TRYOUT_PRESETS } from '../../utils/tryout-presets';

interface TryoutHeaderControlsProps {
  workspace: TryoutWorkspaceRecord;
  filledQuestions: number;
  isComplete: boolean;
  isBusy: boolean;
  queueRunning: boolean;
  onTitleChange: (title: string) => void;
  onPresetChange: (preset: TryoutPresetId) => void;
  onDifficultyChange: (difficulty: TryoutDifficulty) => void;
  onStrictPuChange: (strictPu: boolean) => void;
  onFillFromPool: () => void;
  onAutoFillApi: () => void;
  onStopQueue: () => void;
  onResetWorkspace: () => void;
}

export function TryoutHeaderControls({
  workspace,
  filledQuestions,
  isComplete,
  isBusy,
  queueRunning,
  onTitleChange,
  onPresetChange,
  onDifficultyChange,
  onStrictPuChange,
  onFillFromPool,
  onAutoFillApi,
  onStopQueue,
  onResetWorkspace,
}: TryoutHeaderControlsProps) {
  return (
    <section className="clay-card p-4 flex flex-col gap-3.5" aria-label="Pengaturan paket Try Out">
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-[#1D2042]">Judul Paket Try Out</span>
        <input
          type="text"
          value={workspace.title}
          onChange={(e) => onTitleChange(e.target.value)}
          disabled={isBusy}
          placeholder="Misal: Try Out SNBT #1"
          className="clay-inset px-3.5 py-2.5 text-sm text-[#1D2042] rounded-xl focus:outline-none allow-select"
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-[#1D2042]">Pilihan Paket Try Out</span>
        <div className="grid grid-cols-2 gap-2">
          {(['full_195', 'half_97'] as TryoutPresetId[]).map((presetId) => {
            const active = workspace.preset === presetId;
            return (
              <button
                key={presetId}
                type="button"
                disabled={isBusy}
                onClick={() => onPresetChange(presetId)}
                className={`min-h-11 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'
                }`}
              >
                {TRYOUT_PRESETS[presetId].shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-[#1D2042]">Tingkat Kesulitan AI</span>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: 'utbk', label: 'Standar UTBK' },
              { id: 'hots', label: 'Hard (+1 Level)' },
            ] as { id: TryoutDifficulty; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={isBusy}
              onClick={() => onDifficultyChange(opt.id)}
              className={`min-h-11 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${workspace.difficulty === opt.id ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={isBusy}
        onClick={() => onStrictPuChange(!(workspace.strictPu ?? true))}
        className="clay-inset px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left disabled:opacity-50"
      >
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#1D2042]">
            Aturan Resmi PU ({workspace.preset === 'full_195' ? '3 bagian × 10 menit' : '3 bagian × 5 menit'})
          </p>
          <p className="text-[11px] text-[#7B84A6]">
            Dibagi jadi Induktif · Deduktif · Kuantitatif
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
            (workspace.strictPu ?? true)
              ? 'bg-[#5D6BFF] text-white'
              : 'bg-[#CBD5E1] text-[#1D2042]'
          }`}
        >
          {(workspace.strictPu ?? true) ? 'Aktif' : 'Nonaktif'}
        </span>
      </button>

      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          disabled={isBusy || isComplete}
          onClick={onFillFromPool}
          className="clay-btn min-h-11 py-2.5 px-3 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          <Database size={14} strokeWidth={2} />
          Ambil Soal Tersimpan
        </button>

        {queueRunning ? (
          <button
            type="button"
            onClick={onStopQueue}
            className="clay-btn min-h-11 py-2.5 px-3 text-xs font-semibold text-[#DC2626] flex items-center justify-center gap-1.5"
          >
            <Square size={13} strokeWidth={2.2} />
            Jeda Antrean
          </button>
        ) : (
          <button
            type="button"
            disabled={isBusy || isComplete}
            onClick={onAutoFillApi}
            className="clay-accent min-h-11 py-2.5 px-3 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Sparkles size={14} strokeWidth={2} />
            Isi Otomatis AI
          </button>
        )}
      </div>

      <button
        type="button"
        disabled={isBusy || filledQuestions === 0}
        onClick={onResetWorkspace}
        className="text-xs font-medium text-[#7B84A6] active:text-[#DC2626] inline-flex items-center justify-center gap-1.5 py-2 disabled:opacity-40"
      >
        <RotateCcw size={13} />
        Kosongkan Semua Bagian
      </button>
    </section>
  );
}

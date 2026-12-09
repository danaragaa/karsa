import { Database, Play, RotateCcw, Settings, Sparkles, Square } from 'lucide-react';
import type { TryoutDifficulty, TryoutPresetId, TryoutWorkspaceRecord } from '../../types/tryout';
import { TRYOUT_PRESETS } from '../../utils/tryout-presets';
import { AppTopBar } from '../clay/AppTopBar';

interface TryoutHeaderControlsProps {
  workspace: TryoutWorkspaceRecord;
  filledQuestions: number;
  targetQuestions: number;
  totalDurationSeconds: number;
  isComplete: boolean;
  finalizing?: boolean;
  profileName: string;
  modelName: string;
  isBusy: boolean;
  queueRunning: boolean;
  queueStatus: string | null;
  onBack: () => void;
  onOpenSettings: () => void;
  onTitleChange: (title: string) => void;
  onPresetChange: (preset: TryoutPresetId) => void;
  onDifficultyChange: (difficulty: TryoutDifficulty) => void;
  onStrictPuChange: (strictPu: boolean) => void;
  onFillFromPool: () => void;
  onAutoFillApi: () => void;
  onStopQueue: () => void;
  onStartSimulation?: () => void;
  onResetWorkspace: () => void;
}

function formatTotalMinutes(seconds: number): string {
  const mins = seconds / 60;
  return Number.isInteger(mins) ? `${mins} menit` : `${mins.toFixed(1).replace('.', ',')} menit`;
}

export function TryoutHeaderControls({
  workspace,
  filledQuestions,
  targetQuestions,
  totalDurationSeconds,
  isComplete,
  finalizing = false,
  profileName,
  modelName,
  isBusy,
  queueRunning,
  queueStatus,
  onBack,
  onOpenSettings,
  onTitleChange,
  onPresetChange,
  onDifficultyChange,
  onStrictPuChange,
  onFillFromPool,
  onAutoFillApi,
  onStopQueue,
  onStartSimulation,
  onResetWorkspace,
}: TryoutHeaderControlsProps) {
  const pct = targetQuestions > 0 ? Math.min(100, Math.round((filledQuestions / targetQuestions) * 100)) : 0;

  return (
    <div className="flex flex-col gap-3">
      <AppTopBar
        title="Susun Try Out"
        subtitle="Siapkan paket 160 atau 80 soal waktu resmi"
        onBack={onBack}
        trailing={
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={'Profil Aktif · ' + profileName + ' · ' + modelName}
            className="clay-btn px-3 py-2 text-xs font-semibold text-[#1D2042] inline-flex items-center gap-1.5"
          >
            <Settings size={14} strokeWidth={2} className="text-[#5D6BFF]" />
            <span className="max-w-24 truncate">{profileName || 'Atur API'}</span>
          </button>
        }
      />

      <section className="clay-accent rounded-3xl p-5 text-white flex flex-col gap-3" aria-label="Ringkasan susunan Try Out">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-white/95">Kelengkapan Soal</span>
          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold text-white tabular-nums shrink-0">
            {formatTotalMinutes(totalDurationSeconds)}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-white/90 tabular-nums">
            <span>Total soal terisi</span>
            <span className="font-semibold">{filledQuestions} / {targetQuestions} soal ({pct}%)</span>
          </div>
          <div className="bg-white/25 h-2.5 w-full rounded-full overflow-hidden">
            <div className="bg-white h-full rounded-full transition-all duration-300" style={{ width: `${Math.max(pct > 0 ? 4 : 0, pct)}%` }} />
          </div>
        </div>

        {queueStatus && <p className="text-xs text-white/95 bg-white/15 rounded-xl px-3 py-2 font-medium">{queueStatus}</p>}

        {isComplete && onStartSimulation && (
          <button
            type="button"
            disabled={isBusy}
            onClick={onStartSimulation}
            className="clay-btn-hero w-full py-2.5 px-4 text-xs font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Play size={14} strokeWidth={2.2} />
            {finalizing ? 'Menyimpan Try Out…' : 'Simpan & Mulai Try Out'}
          </button>
        )}
      </section>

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
                  className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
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
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${workspace.difficulty === opt.id ? 'clay-accent text-white' : 'clay-btn text-[#1D2042]'}`}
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
            className="clay-btn py-2.5 px-3 text-xs font-semibold text-[#1D2042] flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Database size={14} strokeWidth={2} />
            Ambil Soal Tersimpan
          </button>

          {queueRunning ? (
            <button
              type="button"
              onClick={onStopQueue}
              className="clay-btn py-2.5 px-3 text-xs font-semibold text-[#DC2626] flex items-center justify-center gap-1.5"
            >
              <Square size={13} strokeWidth={2.2} />
              Jeda Antrean
            </button>
          ) : (
            <button
              type="button"
              disabled={isBusy || isComplete}
              onClick={onAutoFillApi}
              className="clay-accent py-2.5 px-3 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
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
    </div>
  );
}

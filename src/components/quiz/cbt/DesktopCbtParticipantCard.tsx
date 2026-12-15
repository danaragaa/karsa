import { useState, type FormEvent } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import type { SubtestCode } from '../../../types/snbt';

interface DesktopCbtParticipantCardProps {
  participantName: string;
  participantNumber: string;
  subtestCode: SubtestCode;
  subtestName: string;
  sectionStepLabel: string;
  onUpdateProfile: (name: string, number: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'R';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function DesktopCbtParticipantCard({
  participantName,
  participantNumber,
  subtestCode,
  subtestName,
  sectionStepLabel,
  onUpdateProfile,
}: DesktopCbtParticipantCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(participantName);
  const [draftNumber, setDraftNumber] = useState(participantNumber);

  const openEditor = () => {
    setDraftName(participantName);
    setDraftNumber(participantNumber);
    setEditing(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onUpdateProfile(draftName, draftNumber);
    setEditing(false);
  };

  return (
    <section
      aria-label="Kartu identitas peserta"
      className="clay-card rounded-3xl p-4 flex flex-col gap-3 shrink-0"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div
            aria-hidden="true"
            className="clay-accent min-w-11 min-h-11 rounded-2xl flex items-center justify-center text-sm font-bold text-white shrink-0"
          >
            {getInitials(participantName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-(--text-muted)">
              Peserta UTBK
            </p>
            <p className="text-sm font-bold text-[#1D2042] wrap-break-word leading-snug">
              {participantName}
            </p>
            <p className="text-xs font-semibold text-[#5D6BFF] tabular-nums wrap-break-word">
              {participantNumber}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => (editing ? setEditing(false) : openEditor())}
          aria-label={editing ? 'Tutup edit peserta' : 'Edit identitas peserta'}
          className="clay-btn min-h-11 min-w-11 rounded-2xl flex items-center justify-center text-[#1D2042] shrink-0"
        >
          {editing ? <X size={16} strokeWidth={2} /> : <Pencil size={15} strokeWidth={2} />}
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="clay-inset p-3 flex flex-col gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-(--text-muted)">Nama Peserta</span>
            <input
              type="text"
              value={draftName}
              maxLength={48}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Nama lengkap"
              className="w-full min-h-11 px-3 py-2 rounded-xl bg-(--bg-reading) border border-(--border-reading) text-xs font-medium text-[#1D2042] focus:outline-2 focus:outline-[#5D6BFF]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-(--text-muted)">Nomor Peserta</span>
            <input
              type="text"
              value={draftNumber}
              maxLength={24}
              onChange={(e) => setDraftNumber(e.target.value)}
              placeholder="27-0102-0019"
              className="w-full min-h-11 px-3 py-2 rounded-xl bg-(--bg-reading) border border-(--border-reading) text-xs font-medium text-[#1D2042] tabular-nums focus:outline-2 focus:outline-[#5D6BFF]"
            />
          </label>
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="clay-btn min-h-11 px-3 text-xs font-semibold text-[#1D2042]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="clay-accent min-h-11 px-3 text-xs font-semibold text-white inline-flex items-center gap-1"
            >
              <Check size={14} strokeWidth={2.2} />
              Simpan
            </button>
          </div>
        </form>
      )}

      <div className="clay-inset px-3 py-2.5 flex flex-col gap-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-[#5D6BFF]">
            Komponen Aktif · {subtestCode}
          </span>
          <span className="text-[11px] font-medium text-(--text-muted) tabular-nums">
            {sectionStepLabel}
          </span>
        </div>
        <p className="text-xs font-semibold text-[#1D2042] wrap-break-word">
          {subtestName}
        </p>
      </div>
    </section>
  );
}

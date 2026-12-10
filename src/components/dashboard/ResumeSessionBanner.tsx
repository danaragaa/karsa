import { useEffect, useState } from 'react';
import { Clock, Play, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { SimulationDraftRecord } from '../../types/tryout';
import { ResumeSimulationCard } from '../clay/ResumeSimulationCard';
import { clearQuizDraft, getLatestQuizDraft, type QuizSessionDraft } from '../../utils/quiz-session-storage';
import { formatTimer } from '../../utils/session-stats';

interface ResumeSessionBannerProps {
  packageIds: string[];
  legacyDraft: SimulationDraftRecord | null;
  onClearLegacy: () => void;
}

export function ResumeSessionBanner({ packageIds, legacyDraft, onClearLegacy }: ResumeSessionBannerProps) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<QuizSessionDraft | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const packageIdsKey = packageIds.join('\n');

  useEffect(() => {
    let active = true;
    void getLatestQuizDraft(packageIdsKey.split('\n').filter(Boolean)).then((latest) => {
      if (active) setDraft(latest);
    });
    return () => { active = false; };
  }, [packageIdsKey]);

  useEffect(() => {
    if (!draft || draft.mode !== 'simulation' || draft.timerPaused || draft.remainingSeconds === null) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [draft]);

  const resume = (session: QuizSessionDraft) => {
    const params = new URLSearchParams({
      packageId: session.packageId, mode: session.mode, resume: '1',
    });
    if (session.subtestFilter) params.set('subtest', session.subtestFilter);
    if (session.strictPu) params.set('strictPu', '1');
    if (session.mode === 'error_bank') params.set('source', 'error-bank');
    navigate(`/quiz?${params.toString()}`);
  };

  const deleteDraft = () => {
    if (!draft) return;
    clearQuizDraft(draft.packageId, draft.mode);
    if (legacyDraft?.packageId === draft.packageId) onClearLegacy();
    setDraft(null);
    setConfirmDelete(false);
  };

  if (!draft) {
    return legacyDraft ? (
      <ResumeSimulationCard
        draft={legacyDraft}
        onResume={navigate}
        onDiscard={onClearLegacy}
      />
    ) : null;
  }

  const answeredCount = Math.max(0, Math.min(draft.totalQuestions, draft.answeredCount));
  const timeSinceSaved = draft.timerPaused
    ? 0
    : Math.max(0, Math.floor((now - Date.parse(draft.savedAt)) / 1000));
  const remainingSeconds = draft.remainingSeconds === null
    ? null
    : Math.max(0, draft.remainingSeconds - timeSinceSaved);
  return (
    <section className="col-span-2 clay-card rounded-3xl border-(--border-reading) border p-4 flex flex-col gap-3" aria-label="Lanjutkan sesi tersimpan">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex flex-col gap-1">
          <span className="text-xs font-semibold text-(--accent-primary)">Sesi Tertunda</span>
          <h2 className="wrap-break-word text-sm font-semibold text-(--text-primary)">{draft.packageTitle}</h2>
        </div>
        {draft.mode === 'simulation' && remainingSeconds !== null && (
          <span className="clay-inset shrink-0 rounded-2xl px-2.5 py-1.5 inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-(--text-primary)">
            <Clock size={14} className="text-(--accent-primary)" />
            {formatTimer(remainingSeconds)}
          </span>
        )}
      </div>
      <p className="text-xs text-(--text-muted) tabular-nums">
        {draft.mode === 'simulation' ? 'Try Out' : 'Latihan'} · {answeredCount}/{draft.totalQuestions} terjawab
      </p>
      {confirmDelete ? (
        <div className="clay-inset rounded-2xl p-3 flex flex-col gap-2">
          <p className="text-xs leading-relaxed text-(--text-primary)">Hapus draf ini? Paket dan riwayat tersimpan tetap aman.</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setConfirmDelete(false)} className="clay-btn min-h-11 min-w-11 rounded-2xl px-2 text-xs font-semibold text-(--text-primary)">Batal</button>
            <button type="button" onClick={deleteDraft} className="clay-btn min-h-11 min-w-11 rounded-2xl px-2 text-xs font-semibold text-red-600">Hapus Draf</button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => resume(draft)} className="clay-accent min-h-11 min-w-11 rounded-2xl px-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-white">
            <Play size={14} /> Lanjutkan
          </button>
          <button type="button" onClick={() => setConfirmDelete(true)} className="clay-btn min-h-11 min-w-11 rounded-2xl px-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-(--text-primary)">
            <Trash2 size={14} /> Hapus Draf
          </button>
        </div>
      )}
    </section>
  );
}

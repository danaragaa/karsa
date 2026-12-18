import { useCallback, useEffect, useState } from 'react';
import { db, initAndSeedDb } from '../db/database';
import { clearActiveSimulationDraft, getActiveSimulationDraft } from '../db/simulation-drafts';
import type { QuestionPackage, QuizSessionRecord } from '../types/snbt';
import type { SimulationDraftRecord } from '../types/tryout';
import { countDueErrors, getNormalizedSrsState, isItemDue } from '../utils/srs-scheduler';
import { normalizeErrorBankItem, normalizePackageSubtests, normalizeSessionRecord, normalizeSubtestCode } from '../utils/subtest-code';

async function fetchDashboardSnapshot() {
  await initAndSeedDb();
  const [rawPkgs, rawSessions, rawErrors, draft] = await Promise.all([
    db.packages.toArray(),
    db.sessions.toArray(),
    db.errorBank.toArray(),
    getActiveSimulationDraft(),
  ]);
  const pkgs = rawPkgs.map(normalizePackageSubtests);
  const sessions = rawSessions.map(normalizeSessionRecord);
  const errors = rawErrors.map(normalizeErrorBankItem);
  const normalizedDraft = draft && draft.subtestFilter
    ? { ...draft, subtestFilter: normalizeSubtestCode(draft.subtestFilter) ?? null }
    : draft;
  const validDraft = normalizedDraft && pkgs.some((p) => p.id === normalizedDraft.packageId) ? normalizedDraft : null;
  if (draft && !validDraft) await clearActiveSimulationDraft();
  const now = Date.now();
  const dueErrorCount = countDueErrors(errors, now);
  const scheduledErrorCount = errors.filter(
    (e) => !getNormalizedSrsState(e, now).mastered && !isItemDue(e, now),
  ).length;
  return {
    pkgs,
    sessions,
    simCount: sessions.filter((s) => s.mode === 'simulation').length,
    totalSessionCount: sessions.length,
    dueErrorCount,
    scheduledErrorCount,
    validDraft,
  };
}

export function useDashboardData() {
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [sessions, setSessions] = useState<QuizSessionRecord[]>([]);
  const [simSessionCount, setSimSessionCount] = useState(0);
  const [totalSessionCount, setTotalSessionCount] = useState(0);
  const [dueErrorCount, setDueErrorCount] = useState(0);
  const [scheduledErrorCount, setScheduledErrorCount] = useState(0);
  const [activeDraft, setActiveDraft] = useState<SimulationDraftRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const applySnapshot = useCallback((snap: Awaited<ReturnType<typeof fetchDashboardSnapshot>>) => {
    setPackages(snap.pkgs);
    setSessions(snap.sessions);
    setSimSessionCount(snap.simCount);
    setTotalSessionCount(snap.totalSessionCount);
    setDueErrorCount(snap.dueErrorCount);
    setScheduledErrorCount(snap.scheduledErrorCount);
    setActiveDraft(snap.validDraft);
  }, []);

  const refreshData = useCallback(async () => {
    applySnapshot(await fetchDashboardSnapshot());
  }, [applySnapshot]);

  useEffect(() => {
    let active = true;
    fetchDashboardSnapshot()
      .then((snap) => {
        if (!active) return;
        applySnapshot(snap);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Gagal memuat data lokal');
        setLoading(false);
      });

    const onDataRestored = () => {
      void refreshData();
    };
    window.addEventListener('karsa:data-restored', onDataRestored);
    window.addEventListener('karsa:cloud-updated', onDataRestored);

    return () => {
      active = false;
      window.removeEventListener('karsa:data-restored', onDataRestored);
      window.removeEventListener('karsa:cloud-updated', onDataRestored);
    };
  }, [applySnapshot, refreshData]);

  return {
    packages,
    sessions,
    simSessionCount,
    totalSessionCount,
    dueErrorCount,
    scheduledErrorCount,
    activeDraft,
    setActiveDraft,
    loading,
    loadError,
    refreshData,
  };
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LEARNING_PATH_ITEMS } from '../data/learning-path-pu-lbe-akhir';
import { getHighlightedMilestones } from '../data/learning-path-schedule';
import { SYLLABUS_TOPICS } from '../data/syllabus';
import { db, initAndSeedDb, saveTopicProgress } from '../db/database';
import { useHardwareBackHandler } from '../hooks/useAndroidBridge';
import type { TopicMasteryStatus, TopicProgressRecord } from '../types/study';
import { getLocalDateString } from '../utils/atomic-habits-store';
import { getDailyQueue, getDueReviewItems, getOverallProgress } from '../utils/learning-path-planner';
import {
  loadLearningPath,
  saveLearningCustomLink,
  saveLearningFeynmanNote,
  setLearningCapacityMode,
  setLearningItemMastery,
  setLearningStartDate,
  toggleLearningSubStep,
  type CapacityMode,
  type LearningPathState,
  type MasteryStatus,
} from '../utils/learning-path-store';
import {
  loadLearningViewMode,
  saveLearningViewMode,
  type LearningViewMode,
} from '../utils/learning-view-prefs';
import { countDueErrors } from '../utils/srs-scheduler';

export function useLearningPathPage() {
  const navigate = useNavigate();
  const [lpState, setLpState] = useState<LearningPathState>(() => loadLearningPath());
  const [viewMode, setViewMode] = useState<LearningViewMode>(() => loadLearningViewMode());
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [highlightSubStepId, setHighlightSubStepId] = useState<string | null>(null);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [syllabusProgress, setSyllabusProgress] = useState<Record<string, TopicProgressRecord>>({});
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [dueErrorCount, setDueErrorCount] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [todayStr] = useState(() => getLocalDateString());
  const [nowMs] = useState(() => Date.now());

  const showNotice = useCallback((text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(null), 2200);
  }, []);

  const refreshLearningPath = useCallback(() => {
    setLpState(loadLearningPath());
  }, []);

  useEffect(() => {
    let active = true;
    initAndSeedDb()
      .then(() => Promise.all([db.topicProgress.toArray(), db.errorBank.toArray()]))
      .then(([records, errors]) => {
        if (!active) return;
        const map: Record<string, TopicProgressRecord> = {};
        records.forEach((rec) => { map[rec.topicId] = rec; });
        setSyllabusProgress(map);
        setDueErrorCount(countDueErrors(errors));
      })
      .catch(() => {});

    window.addEventListener('karsa:learning-path-updated', refreshLearningPath);
    window.addEventListener('karsa:cloud-updated', refreshLearningPath);
    return () => {
      active = false;
      window.removeEventListener('karsa:learning-path-updated', refreshLearningPath);
      window.removeEventListener('karsa:cloud-updated', refreshLearningPath);
    };
  }, [refreshLearningPath]);

  const selectedItem = useMemo(
    () => LEARNING_PATH_ITEMS.find((i) => i.id === selectedItemId) ?? null,
    [selectedItemId],
  );
  const selectedTopic = useMemo(
    () => SYLLABUS_TOPICS.find((t) => t.id === selectedTopicId) ?? null,
    [selectedTopicId],
  );

  useHardwareBackHandler(selectedTopic !== null, () => setSelectedTopicId(null));

  const overall = useMemo(() => getOverallProgress(lpState), [lpState]);
  const queue = useMemo(() => getDailyQueue(lpState, todayStr), [lpState, todayStr]);
  const dueReviews = useMemo(() => getDueReviewItems(lpState, nowMs), [lpState, nowMs]);
  const highlightedMilestones = useMemo(() => getHighlightedMilestones(todayStr, 14), [todayStr]);

  const handleToggleSubStep = useCallback((id: string) => setLpState(toggleLearningSubStep(id)), []);
  const handleChangeCapacity = useCallback((m: CapacityMode) => setLpState(setLearningCapacityMode(m)), []);
  const handleChangeMastery = useCallback((id: string, s: MasteryStatus) => setLpState(setLearningItemMastery(id, s)), []);
  const handleSaveNote = useCallback((id: string, t: string) => setLpState(saveLearningFeynmanNote(id, t)), []);
  const handleChangeViewMode = useCallback((m: LearningViewMode) => setViewMode(saveLearningViewMode(m)), []);
  const handleOpenItem = useCallback((id: string) => { setHighlightSubStepId(null); setSelectedItemId(id); }, []);
  const handleOpenStep = useCallback((itemId: string, stepId: string) => { setHighlightSubStepId(stepId); setSelectedItemId(itemId); }, []);
  const handleCloseItem = useCallback(() => { setHighlightSubStepId(null); setSelectedItemId(null); }, []);
  const handleSaveLink = useCallback((id: string, url: string) => {
    const res = saveLearningCustomLink(id, url);
    if (!res.ok) return res;
    setLpState(res.state);
    return { ok: true as const };
  }, []);
  const handleSaveStartDate = useCallback((nextDate: string) => {
    setLpState(setLearningStartDate(nextDate));
    showNotice('Tanggal mulai belajar diperbarui');
  }, [showNotice]);
  const handlePracticeChapter = useCallback((subtest: string, focusTitle: string) => {
    navigate(`/generate?subtest=${encodeURIComponent(subtest)}&focus=${encodeURIComponent(focusTitle)}`);
  }, [navigate]);
  const handleSyllabusStatus = useCallback(async (topicId: string, status: TopicMasteryStatus) => {
    const saved = await saveTopicProgress(topicId, { status });
    setSyllabusProgress((prev) => ({ ...prev, [topicId]: saved }));
  }, []);
  const handleSyllabusNotes = useCallback(async (topicId: string, personalNotes: string) => {
    const saved = await saveTopicProgress(topicId, { personalNotes });
    setSyllabusProgress((prev) => ({ ...prev, [topicId]: saved }));
  }, []);

  return {
    navigate, lpState, viewMode, selectedItem, selectedTopic, highlightSubStepId,
    startDateOpen, setStartDateOpen, setSelectedTopicId, syllabusProgress, dueErrorCount,
    notice, overall, queue, dueReviews, highlightedMilestones, handleToggleSubStep,
    handleChangeCapacity, handleChangeMastery, handleSaveNote, handleChangeViewMode,
    handleOpenItem, handleOpenStep, handleCloseItem, handleSaveLink, handleSaveStartDate,
    handlePracticeChapter, handleSyllabusStatus, handleSyllabusNotes,
  };
}

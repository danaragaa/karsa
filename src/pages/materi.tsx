import { useState } from 'react';
import { AppTopBar } from '../components/clay/AppTopBar';
import { BottomNav } from '../components/clay/BottomNav';
import { Snackbar } from '../components/clay/Snackbar';
import { LearningHeaderCard, type MateriSubTab } from '../components/study/LearningHeaderCard';
import { LearningItemSheet } from '../components/study/LearningItemSheet';
import { LearningPathTab } from '../components/study/LearningPathTab';
import { LearningScheduleTab } from '../components/study/LearningScheduleTab';
import { LearningStartDateSheet } from '../components/study/LearningStartDateSheet';
import { LearningTodayTab } from '../components/study/LearningTodayTab';
import { TopicDetailSheet } from '../components/study/TopicDetailSheet';
import { useLearningPathPage } from '../hooks/useLearningPathPage';
import { buildAtomicQuizUrl } from '../utils/atomic-session-launcher';

export default function MateriPage() {
  const [activeTab, setActiveTab] = useState<MateriSubTab>('today');
  const p = useLearningPathPage();

  return (
    <div className="min-h-dvh">
      <main className="max-w-md lg:max-w-5xl mx-auto min-h-dvh px-4 lg:px-6 safe-top safe-bottom-nav lg:pb-8 flex flex-col gap-4">
        <AppTopBar
          title="Peta Belajar"
          subtitle="Jadwal Fleksibel & Kurikulum UTBK 2027"
          onBack={() => p.navigate('/')}
        />

        <LearningHeaderCard
          checkedSubSteps={p.overall.checkedSubSteps}
          totalSubSteps={p.overall.totalSubSteps}
          pct={p.overall.pct}
          daysToUtbk={p.queue.daysToUtbk}
          activeBlock={p.queue.activeBlock}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenStartDate={() => p.setStartDateOpen(true)}
        />

        {activeTab === 'today' && (
          <LearningTodayTab
            state={p.lpState}
            queue={p.queue}
            highlightedMilestones={p.highlightedMilestones}
            dueReviews={p.dueReviews}
            onChangeCapacity={p.handleChangeCapacity}
            onToggleSubStep={p.handleToggleSubStep}
            onOpenItem={p.handleOpenItem}
            onStartAtomic={() => p.navigate(buildAtomicQuizUrl())}
          />
        )}

        {activeTab === 'path' && (
          <LearningPathTab
            state={p.lpState}
            viewMode={p.viewMode}
            onChangeViewMode={p.handleChangeViewMode}
            byTrack={p.overall.byTrack}
            syllabusProgress={p.syllabusProgress}
            onSelectItem={p.handleOpenItem}
            onOpenStep={p.handleOpenStep}
            onPracticeChapter={p.handlePracticeChapter}
            onSelectSyllabusTopic={p.setSelectedTopicId}
          />
        )}

        {activeTab === 'schedule' && (
          <LearningScheduleTab
            state={p.lpState}
            viewMode={p.viewMode}
            onChangeViewMode={p.handleChangeViewMode}
            activeBlockId={p.queue.activeBlock.id}
            onSelectItem={p.handleOpenItem}
            onOpenStep={p.handleOpenStep}
            onPracticeChapter={p.handlePracticeChapter}
            onOpenStartDate={() => p.setStartDateOpen(true)}
          />
        )}
      </main>

      <BottomNav activeTab="materi" errorCount={p.dueErrorCount} />

      {p.selectedItem && (
        <LearningItemSheet
          key={p.selectedItem.id}
          item={p.selectedItem}
          state={p.lpState}
          highlightSubStepId={p.highlightSubStepId}
          onToggleSubStep={p.handleToggleSubStep}
          onChangeMastery={p.handleChangeMastery}
          onSaveNote={p.handleSaveNote}
          onSaveLink={p.handleSaveLink}
          onClose={p.handleCloseItem}
        />
      )}

      {p.startDateOpen && (
        <LearningStartDateSheet
          startDate={p.lpState.startDate}
          onSave={p.handleSaveStartDate}
          onClose={() => p.setStartDateOpen(false)}
        />
      )}

      {p.selectedTopic && (
        <TopicDetailSheet
          key={p.selectedTopic.id}
          topic={p.selectedTopic}
          progress={p.syllabusProgress[p.selectedTopic.id]}
          onStatusChange={p.handleSyllabusStatus}
          onSaveNotes={p.handleSyllabusNotes}
          onClose={() => p.setSelectedTopicId(null)}
        />
      )}

      <Snackbar message={p.notice} hasBottomNav />
    </div>
  );
}

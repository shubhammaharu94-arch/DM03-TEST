import React, { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { ExamPapersWorkspace } from './components/ExamPapersWorkspace';
import { LessonsWorkspace } from './components/LessonsWorkspace';
import { OverviewSection } from './components/OverviewSection';
import { useNumberCraftStore } from './hooks/useNumberCraftStore';
import type { AppSection, CurriculumTopic } from './types';

export default function App() {
  const store = useNumberCraftStore();
  const [section, setSection] = useState<AppSection>('overview');
  const [lessonTopicFilter, setLessonTopicFilter] = useState<CurriculumTopic | 'All'>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = (next: AppSection, topic?: CurriculumTopic) => {
    if (topic) {
      setLessonTopicFilter(topic);
    } else if (next === 'lessons' && section !== 'lessons') {
      setLessonTopicFilter('All');
    }
    setSection(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            NumberCraft
          </button>

          {/* Zone 2: 4 Single-line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'lessons', label: 'Lessons' },
                { id: 'exams', label: 'Exam Papers' },
                { id: 'analytics', label: 'Analytics' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  section === item.id
                    ? 'text-slate-900 border-sky-600 font-semibold'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            {store.user ? (
              <button
                type="button"
                onClick={() => void store.signOutUser()}
                title="Sign out of Google account"
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <span className="max-w-[130px] truncate">
                  {store.profile?.displayName || store.user.displayName || 'Account'}
                </span>
                <LogOut className="w-3.5 h-3.5 text-slate-500" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void store.signInWithGoogle()}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'lessons', label: 'Lessons' },
                { id: 'exams', label: 'Exam Papers' },
                { id: 'analytics', label: 'Analytics' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`text-left px-3 py-2.5 text-sm font-medium rounded-lg ${
                  section === item.id
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {store.authError && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2.5 text-xs text-red-800">
            {store.authError}
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {section === 'overview' && (
          <OverviewSection
            targetLevel={store.targetLevel}
            studentSummary={store.studentSummary}
            onExploreLessons={(topic) => navigate('lessons', topic)}
            onExploreExams={() => navigate('exams')}
            onOpenAnalytics={() => navigate('analytics')}
          />
        )}

        {section === 'lessons' && (
          <LessonsWorkspace
            key={lessonTopicFilter}
            lessonProgressList={store.lessonProgressList}
            initialTopicFilter={lessonTopicFilter}
            onSaveProgress={store.saveLessonProgress}
          />
        )}

        {section === 'exams' && (
          <ExamPapersWorkspace
            examAttempts={store.examAttemptsList}
            onSubmitExam={store.submitExamAttempt}
            onNavigateAnalytics={() => navigate('analytics')}
          />
        )}

        {section === 'analytics' && (
          <AnalyticsDashboard
            user={store.user}
            targetLevel={store.targetLevel}
            activeClassroom={store.activeClassroom}
            lessonProgressList={store.lessonProgressList}
            examAttemptsList={store.examAttemptsList}
            studentSummary={store.studentSummary}
            teacherClassrooms={store.teacherClassrooms}
            selectedTeacherClassroomId={store.selectedTeacherClassroomId}
            setSelectedTeacherClassroomId={store.setSelectedTeacherClassroomId}
            cohortEnrollments={store.cohortEnrollments}
            cohortLessons={store.cohortLessons}
            cohortExams={store.cohortExams}
            loadingTeacherData={store.loadingTeacherData}
            onSignIn={store.signInWithGoogle}
            onUpdateTargetLevel={store.updateTargetLevel}
            onCreateClassroom={store.createClassroom}
            onJoinClassroom={store.joinClassroom}
            onReviewExamAttempt={store.reviewExamAttempt}
            onGoToLessons={(topic) => navigate('lessons', topic)}
            onGoToExams={() => navigate('exams')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} NumberCraft · Functional Skills Maths Practice</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('lessons')}
              className="hover:text-slate-900 transition-colors"
            >
              Interactive Lessons
            </button>
            <button
              type="button"
              onClick={() => navigate('exams')}
              className="hover:text-slate-900 transition-colors"
            >
              Sample Papers
            </button>
            <button
              type="button"
              onClick={() => navigate('analytics')}
              className="hover:text-slate-900 transition-colors"
            >
              Analytics Console
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Play,
  XCircle,
} from 'lucide-react';
import { LESSON_IMAGES, LESSONS } from '../data/curriculum';
import type {
  CurriculumTopic,
  LessonDefinition,
  LessonProgressRecord,
  QualificationLevel,
} from '../types';
import { LessonSimulationStage } from './LessonSimulations';

interface LessonsWorkspaceProps {
  lessonProgressList: LessonProgressRecord[];
  initialTopicFilter?: CurriculumTopic | 'All';
  onSaveProgress: (params: {
    lessonId: string;
    completedSteps: number;
    totalSteps: number;
    masteryScore: number;
    status: 'in_progress' | 'completed';
  }) => Promise<void>;
}

export function LessonsWorkspace({
  lessonProgressList,
  initialTopicFilter = 'All',
  onSaveProgress,
}: LessonsWorkspaceProps) {
  const [topicFilter, setTopicFilter] = useState<CurriculumTopic | 'All'>(initialTopicFilter);
  const [levelFilter, setLevelFilter] = useState<QualificationLevel | 'All'>('All');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  const filteredLessons = useMemo(() => {
    return LESSONS.filter((lesson) => {
      if (topicFilter !== 'All' && lesson.topic !== topicFilter) return false;
      if (levelFilter !== 'All' && lesson.level !== levelFilter) return false;
      return true;
    });
  }, [topicFilter, levelFilter]);

  const activeLesson = useMemo(
    () => LESSONS.find((l) => l.id === activeLessonId) ?? null,
    [activeLessonId]
  );

  if (activeLesson) {
    const existing = lessonProgressList.find((p) => p.lessonId === activeLesson.id);
    return (
      <ActiveLessonStudio
        lesson={activeLesson}
        existingProgress={existing}
        onBack={() => setActiveLessonId(null)}
        onSaveProgress={onSaveProgress}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-sky-700">Interactive Curriculum</p>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            Visual Maths Labs &amp; Guided Practice
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Explore live simulations before solving multi-mark Functional Skills problems with worked mark-scheme feedback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Number', 'Measures & Shape', 'Handling Data'] as const).map(
              (topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setTopicFilter(topic)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    topicFilter === topic
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {topic === 'All' ? 'All Strands' : topic}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Entry 3', 'Level 1', 'Level 2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  levelFilter === lvl
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl === 'All' ? 'All Levels' : lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredLessons.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">
            No lessons match those filters
          </p>
          <p className="text-sm text-slate-600">
            Reset the strand or qualification level filter to view all 6 interactive modules.
          </p>
          <button
            type="button"
            onClick={() => {
              setTopicFilter('All');
              setLevelFilter('All');
            }}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
          >
            Show All Lessons
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLessons.map((lesson) => {
            const progress = lessonProgressList.find((p) => p.lessonId === lesson.id);
            const pct = progress
              ? Math.round((progress.completedSteps / progress.totalSteps) * 100)
              : 0;
            const imgSrc = LESSON_IMAGES[lesson.topic];

            return (
              <article
                key={lesson.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
              >
                <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                  <img
                    src={imgSrc}
                    alt={`${lesson.title} studio preview`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{lesson.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{lesson.durationMinutes} min</span>
                    </div>

                    <h3 className="text-lg font-semibold text-slate-900 leading-snug">
                      {lesson.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {lesson.summary}
                    </p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {progress?.status === 'completed'
                          ? `Completed · ${progress.masteryScore}% mastery`
                          : progress
                          ? `In progress · ${progress.completedSteps}/${progress.totalSteps} steps`
                          : 'Not started'}
                      </span>
                      <span className="font-mono tabular-nums font-medium text-slate-700">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full transition-all duration-200 ${
                          progress?.status === 'completed' ? 'bg-emerald-600' : 'bg-sky-600'
                        }`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveLessonId(lesson.id)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      <Play className="w-4 h-4" />
                      {progress?.status === 'completed'
                        ? 'Revisit Interactive Lab'
                        : progress
                        ? 'Continue Lesson'
                        : 'Launch Interactive Lesson'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ActiveLessonStudio({
  lesson,
  existingProgress,
  onBack,
  onSaveProgress,
}: {
  lesson: LessonDefinition;
  existingProgress?: LessonProgressRecord;
  onBack: () => void;
  onSaveProgress: LessonsWorkspaceProps['onSaveProgress'];
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const challenge = lesson.challenges[stepIdx];
  const userVal = answers[challenge.id] ?? '';
  const isChecked = !!checkedMap[challenge.id];

  const isAnswerCorrect = (cId: string): boolean => {
    const ch = lesson.challenges.find((item) => item.id === cId);
    if (!ch) return false;
    const raw = (answers[cId] ?? '').trim();
    if (!raw) return false;
    if (ch.inputType === 'choice') {
      return raw === String(ch.correctAnswer);
    }
    const parsed = Number(raw.replace(/[£€,%]/g, '').trim());
    if (Number.isNaN(parsed)) return false;
    const target = Number(ch.correctAnswer);
    const tol = ch.tolerance ?? 0.01;
    return Math.abs(parsed - target) <= tol;
  };

  const handleCheck = async () => {
    if (!userVal.trim()) return;
    const nextChecked = { ...checkedMap, [challenge.id]: true };
    setCheckedMap(nextChecked);

    const attemptedCount = Object.keys(nextChecked).length;
    const correctMarks = lesson.challenges.reduce((sum, ch) => {
      if (nextChecked[ch.id] && isAnswerCorrect(ch.id)) {
        return sum + ch.marks;
      }
      return sum;
    }, 0);
    const totalMarks = lesson.challenges.reduce((sum, ch) => sum + ch.marks, 0);
    const masteryScore = Math.round((correctMarks / totalMarks) * 100);
    const allDone = attemptedCount >= lesson.challenges.length;

    setSaving(true);
    try {
      await onSaveProgress({
        lessonId: lesson.id,
        completedSteps: attemptedCount,
        totalSteps: lesson.challenges.length,
        masteryScore,
        status: allDone ? 'completed' : 'in_progress',
      });
      setSavedMessage(
        existingProgress?.status === 'completed'
          ? 'Sandbox checked (previous mastery preserved).'
          : allDone
          ? 'Lesson completed and synced to analytics.'
          : 'Step progress saved.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Interactive Lessons
          </button>
          <h2 className="text-2xl font-semibold text-slate-900">{lesson.title}</h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{lesson.topic}</span>
            <span aria-hidden="true">·</span>
            <span>{lesson.level}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-700">{lesson.formulaLabel}</span>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-500">Learning Objective</p>
          <p className="text-sm font-medium text-slate-800 max-w-md">
            {lesson.learningObjective}
          </p>
        </div>
      </div>

      <section aria-label="Interactive simulation workbench">
        <LessonSimulationStage kind={lesson.simulationKind} />
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-medium text-sky-700">
              Checkpoint {stepIdx + 1} of {lesson.challenges.length}
            </p>
            <h3 className="text-lg font-semibold text-slate-900">
              Applied Practice Problem
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            {lesson.challenges.map((ch, idx) => {
              const checked = !!checkedMap[ch.id];
              const right = checked && isAnswerCorrect(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  className={`px-3 py-1.5 text-xs font-mono tabular-nums rounded-md border transition-colors whitespace-nowrap ${
                    idx === stepIdx
                      ? 'bg-slate-900 text-white border-slate-900'
                      : right
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : checked
                      ? 'bg-red-50 text-red-800 border-red-200'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  Q{idx + 1} ({ch.marks}m)
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-base text-slate-900 leading-relaxed font-medium">
            {challenge.prompt}
          </p>

          {challenge.inputType === 'number' ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white focus-within:ring-2 focus-within:ring-sky-600 focus-within:border-sky-600 overflow-hidden">
                {challenge.unitPrefix && (
                  <span className="px-3 py-2 bg-slate-50 border-r border-slate-200 text-sm font-mono text-slate-600">
                    {challenge.unitPrefix}
                  </span>
                )}
                <input
                  type="text"
                  inputMode="decimal"
                  value={userVal}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [challenge.id]: e.target.value }))
                  }
                  placeholder="Enter your answer"
                  className="px-3 py-2 text-sm font-mono tabular-nums w-44 focus:outline-none"
                />
                {challenge.unitSuffix && (
                  <span className="px-3 py-2 bg-slate-50 border-l border-slate-200 text-sm font-mono text-slate-600">
                    {challenge.unitSuffix}
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={!userVal.trim() || saving}
                onClick={handleCheck}
                className="px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {saving ? 'Saving...' : 'Check Answer'}
              </button>

              <button
                type="button"
                onClick={() =>
                  setShowHint((prev) => ({ ...prev, [challenge.id]: !prev[challenge.id] }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <HelpCircle className="w-4 h-4" />
                {showHint[challenge.id] ? 'Hide Hint' : 'Show Method Hint'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2.5 max-w-2xl">
                {(challenge.choices ?? []).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [challenge.id]: choice }))
                    }
                    className={`text-left px-4 py-3 text-sm rounded-lg border transition-colors ${
                      userVal === choice
                        ? 'bg-sky-50 border-sky-600 text-slate-900 font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {choice}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={!userVal.trim() || saving}
                  onClick={handleCheck}
                  className="px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? 'Saving...' : 'Check Answer'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setShowHint((prev) => ({ ...prev, [challenge.id]: !prev[challenge.id] }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:text-slate-900 transition-colors"
                >
                  <HelpCircle className="w-4 h-4" />
                  {showHint[challenge.id] ? 'Hide Hint' : 'Show Method Hint'}
                </button>
              </div>
            </div>
          )}

          {showHint[challenge.id] && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700">
              <span className="font-semibold text-slate-900">Method Hint: </span>
              {challenge.hint}
            </div>
          )}

          {isChecked && (
            <div
              className={`p-4 rounded-lg border space-y-1.5 ${
                isAnswerCorrect(challenge.id)
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold">
                {isAnswerCorrect(challenge.id) ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>Correct · {challenge.marks} marks awarded</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-red-700" />
                    <span>
                      Not quite · Expected{' '}
                      <span className="font-mono tabular-nums">
                        {challenge.unitPrefix ?? ''}
                        {challenge.correctAnswer}
                        {challenge.unitSuffix ? ` ${challenge.unitSuffix}` : ''}
                      </span>
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm leading-relaxed">
                <span className="font-medium">Worked Method: </span>
                {challenge.workedSolution}
              </p>
              {savedMessage && (
                <p className="text-xs text-slate-600 pt-1">{savedMessage}</p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Previous Question
          </button>

          {stepIdx < lesson.challenges.length - 1 ? (
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(lesson.challenges.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
            >
              Next Question
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors"
            >
              Finish &amp; Return to Lessons
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

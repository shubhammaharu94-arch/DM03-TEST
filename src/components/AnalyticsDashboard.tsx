import React, { useMemo, useState } from 'react';
import {
  Activity,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Plus,
  Search,
  UserPlus,
  XCircle,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { LESSONS } from '../data/curriculum';
import type {
  ClassroomRecord,
  CurriculumTopic,
  EnrollmentRecord,
  ExamAttemptRecord,
  LessonProgressRecord,
  QualificationLevel,
} from '../types';

interface AnalyticsDashboardProps {
  user: User | null;
  targetLevel: QualificationLevel;
  activeClassroom: ClassroomRecord | null;
  lessonProgressList: LessonProgressRecord[];
  examAttemptsList: ExamAttemptRecord[];
  studentSummary: {
    completedLessons: number;
    totalLessons: number;
    examsTaken: number;
    examsPassed: number;
    avgScore: number;
    passRate: number;
    weakestTopic: string;
  };
  teacherClassrooms: ClassroomRecord[];
  selectedTeacherClassroomId: string;
  setSelectedTeacherClassroomId: (id: string) => void;
  cohortEnrollments: EnrollmentRecord[];
  cohortLessons: LessonProgressRecord[];
  cohortExams: ExamAttemptRecord[];
  loadingTeacherData: boolean;
  onSignIn: () => Promise<void>;
  onUpdateTargetLevel: (lvl: QualificationLevel) => Promise<void>;
  onCreateClassroom: (
    title: string,
    level: QualificationLevel,
    customCode?: string
  ) => Promise<string>;
  onJoinClassroom: (code: string) => Promise<ClassroomRecord>;
  onReviewExamAttempt: (attemptId: string, note: string) => Promise<void>;
  onGoToLessons: (topic?: CurriculumTopic) => void;
  onGoToExams: () => void;
}

export function AnalyticsDashboard({
  user,
  targetLevel,
  activeClassroom,
  lessonProgressList,
  examAttemptsList,
  studentSummary,
  teacherClassrooms,
  selectedTeacherClassroomId,
  setSelectedTeacherClassroomId,
  cohortEnrollments,
  cohortLessons,
  cohortExams,
  loadingTeacherData,
  onSignIn,
  onUpdateTargetLevel,
  onCreateClassroom,
  onJoinClassroom,
  onReviewExamAttempt,
  onGoToLessons,
  onGoToExams,
}: AnalyticsDashboardProps) {
  const [roleView, setRoleView] = useState<'student' | 'teacher'>('student');

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-sky-700 font-medium">
            <Activity className="w-3.5 h-3.5" />
            <span>
              {user
                ? 'Live Cloud Sync Active'
                : 'Local Browser Tracking · Sign in for Live Cohort Sync'}
            </span>
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            Real-Time Performance Analytics
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            Monitor topic mastery, mock exam trajectories, and live cohort progress across Functional Skills Maths strands.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setRoleView('student')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                roleView === 'student'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Student Analytics
            </button>
            <button
              type="button"
              onClick={() => setRoleView('teacher')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                roleView === 'teacher'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Teacher Console
            </button>
          </div>
        </div>
      </div>

      {roleView === 'student' ? (
        <StudentAnalyticsPanel
          user={user}
          targetLevel={targetLevel}
          activeClassroom={activeClassroom}
          lessonProgressList={lessonProgressList}
          examAttemptsList={examAttemptsList}
          studentSummary={studentSummary}
          onSignIn={onSignIn}
          onUpdateTargetLevel={onUpdateTargetLevel}
          onJoinClassroom={onJoinClassroom}
          onGoToLessons={onGoToLessons}
          onGoToExams={onGoToExams}
        />
      ) : (
        <TeacherConsolePanel
          user={user}
          teacherClassrooms={teacherClassrooms}
          selectedTeacherClassroomId={selectedTeacherClassroomId}
          setSelectedTeacherClassroomId={setSelectedTeacherClassroomId}
          cohortEnrollments={cohortEnrollments}
          cohortLessons={cohortLessons}
          cohortExams={cohortExams}
          loadingTeacherData={loadingTeacherData}
          onSignIn={onSignIn}
          onCreateClassroom={onCreateClassroom}
          onJoinClassroom={onJoinClassroom}
          onReviewExamAttempt={onReviewExamAttempt}
        />
      )}
    </div>
  );
}

function StudentAnalyticsPanel({
  user,
  targetLevel,
  activeClassroom,
  lessonProgressList,
  examAttemptsList,
  studentSummary,
  onSignIn,
  onUpdateTargetLevel,
  onJoinClassroom,
  onGoToLessons,
  onGoToExams,
}: {
  user: User | null;
  targetLevel: QualificationLevel;
  activeClassroom: ClassroomRecord | null;
  lessonProgressList: LessonProgressRecord[];
  examAttemptsList: ExamAttemptRecord[];
  studentSummary: AnalyticsDashboardProps['studentSummary'];
  onSignIn: () => Promise<void>;
  onUpdateTargetLevel: (lvl: QualificationLevel) => Promise<void>;
  onJoinClassroom: (code: string) => Promise<ClassroomRecord>;
  onGoToLessons: (topic?: CurriculumTopic) => void;
  onGoToExams: () => void;
}) {
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinFeedback, setJoinFeedback] = useState<{
    type: 'ok' | 'err';
    msg: string;
  } | null>(null);
  const [joining, setJoining] = useState(false);

  const strandAverages = useMemo(() => {
    const map: Record<CurriculumTopic, number[]> = {
      Number: [],
      'Measures & Shape': [],
      'Handling Data': [],
    };
    lessonProgressList.forEach((l) => {
      if (l.masteryScore > 0) map[l.topic].push(l.masteryScore);
    });
    examAttemptsList.forEach((e) => {
      map.Number.push(e.topicBreakdown.number);
      map['Measures & Shape'].push(e.topicBreakdown.measures);
      map['Handling Data'].push(e.topicBreakdown.data);
    });

    return (Object.keys(map) as CurriculumTopic[]).map((topic) => {
      const vals = map[topic];
      const avg =
        vals.length > 0
          ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)
          : 0;
      return { topic, avg, samples: vals.length };
    });
  }, [lessonProgressList, examAttemptsList]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinFeedback(null);
    setJoining(true);
    try {
      const joined = await onJoinClassroom(joinCodeInput);
      setJoinFeedback({
        type: 'ok',
        msg: `Enrolled in ${joined.title} (${joined.id}). Your live scores now stream to ${joined.teacherName}.`,
      });
      setJoinCodeInput('');
    } catch (err) {
      setJoinFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'Unable to join classroom.',
      });
    } finally {
      setJoining(false);
    }
  };

  const orderedExams = useMemo(() => [...examAttemptsList].reverse(), [examAttemptsList]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">Lessons Completed</p>
          <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {studentSummary.completedLessons} / {studentSummary.totalLessons}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">Average Score</p>
          <p className="text-2xl font-semibold font-mono tabular-nums text-sky-700">
            {studentSummary.avgScore}%
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">Mock Pass Rate</p>
          <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {studentSummary.passRate}%
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">Target Level</p>
          <div className="flex items-center gap-1 pt-0.5">
            {(['Entry 3', 'Level 1', 'Level 2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => void onUpdateTargetLevel(lvl)}
                className={`px-2 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
                  targetLevel === lvl
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Sample Exam Score Trajectory
              </h3>
              <p className="text-xs text-slate-500">
                Chronological percentage score across completed mock papers
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToExams}
              className="px-3 py-1.5 text-xs font-medium text-sky-700 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors whitespace-nowrap"
            >
              Take New Paper
            </button>
          </div>

          {orderedExams.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 text-center space-y-3">
              <p className="text-sm font-medium text-slate-900">
                No exam attempts recorded yet
              </p>
              <p className="text-xs text-slate-600">
                Complete any sample paper to plot your score trend and unlock diagnostic strand insights.
              </p>
              <button
                type="button"
                onClick={onGoToExams}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800"
              >
                Open Sample Exam Papers
              </button>
            </div>
          ) : (
            <ScoreTrajectoryChart attempts={orderedExams} />
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Curriculum Strand Mastery
            </h3>
            <p className="text-xs text-slate-500">
              Combined accuracy from interactive lessons and sample papers
            </p>
          </div>

          <div className="space-y-4">
            {strandAverages.map((item) => (
              <div key={item.topic} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">{item.topic}</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {item.samples > 0 ? `${item.avg}%` : 'No data'}
                  </span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${item.avg}%` }}
                    className={`h-full transition-all duration-200 ${
                      item.avg >= 70
                        ? 'bg-emerald-600'
                        : item.avg >= 50
                        ? 'bg-sky-600'
                        : item.samples > 0
                        ? 'bg-amber-600'
                        : 'bg-slate-200'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            <div className="text-xs text-slate-600">
              Priority focus:{' '}
              <strong className="text-slate-900">{studentSummary.weakestTopic}</strong>
            </div>
            <button
              type="button"
              onClick={() =>
                onGoToLessons(
                  studentSummary.weakestTopic === 'Number' ||
                    studentSummary.weakestTopic === 'Measures & Shape' ||
                    studentSummary.weakestTopic === 'Handling Data'
                    ? studentSummary.weakestTopic
                    : undefined
                )
              }
              className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              Practice Topic
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Classroom Cohort Link
            </h3>
            <p className="text-xs text-slate-500">
              {activeClassroom
                ? `Connected to ${activeClassroom.title} (${activeClassroom.id}) · Teacher: ${activeClassroom.teacherName}`
                : 'Enter a teacher join code to share your live lesson and exam analytics with your class.'}
            </p>
          </div>

          {!user ? (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-xs font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 whitespace-nowrap self-start"
            >
              Sign In to Join a Classroom
            </button>
          ) : (
            <form onSubmit={handleJoin} className="flex items-center gap-2">
              <input
                type="text"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                placeholder="Join code (e.g. FS2026)"
                className="px-3 py-2 text-xs font-mono uppercase border border-slate-300 rounded-lg w-44 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
              <button
                type="submit"
                disabled={joining || joinCodeInput.trim().length < 3}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
              >
                {joining ? 'Joining...' : activeClassroom ? 'Switch Class' : 'Join Class'}
              </button>
            </form>
          )}
        </div>

        {joinFeedback && (
          <p
            className={`text-xs font-medium ${
              joinFeedback.type === 'ok' ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {joinFeedback.msg}
          </p>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            Submitted Exam Papers &amp; Teacher Feedback
          </h3>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {examAttemptsList.length} attempts
          </span>
        </div>

        {examAttemptsList.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Your submitted sample exam papers and teacher marking notes will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-6 font-medium">Exam Paper</th>
                  <th className="py-3 px-4 font-medium">Level</th>
                  <th className="py-3 px-4 font-medium text-right">Marks</th>
                  <th className="py-3 px-4 font-medium text-right">Score</th>
                  <th className="py-3 px-4 font-medium">Outcome</th>
                  <th className="py-3 px-6 font-medium">Teacher Feedback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {examAttemptsList.map((attempt) => (
                  <tr key={attempt.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-6 font-medium text-slate-900">
                      {attempt.paperTitle}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{attempt.level}</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      {attempt.marksEarned}/{attempt.totalMarks}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {attempt.score}%
                    </td>
                    <td className="py-3.5 px-4">
                      {attempt.passed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Passed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
                          <XCircle className="w-3.5 h-3.5" />
                          Needs Practice
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-xs text-slate-600">
                      {attempt.status === 'reviewed' ? (
                        <span>
                          <strong className="text-slate-900">Reviewed:</strong>{' '}
                          {attempt.teacherNote || 'Marked complete'}
                        </span>
                      ) : (
                        <span className="text-slate-400">Awaiting review</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreTrajectoryChart({ attempts }: { attempts: ExamAttemptRecord[] }) {
  const width = 560;
  const height = 190;
  const padX = 36;
  const padY = 24;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const points = attempts.map((a, idx) => {
    const x =
      attempts.length === 1
        ? padX + plotW / 2
        : padX + (idx / (attempts.length - 1)) * plotW;
    const y = padY + plotH - (a.score / 100) * plotH;
    return { x, y, score: a.score, label: `Attempt ${idx + 1}` };
  });

  const passY = padY + plotH - 0.6 * plotH;
  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48">
        {[0, 25, 50, 75, 100].map((tick) => {
          const y = padY + plotH - (tick / 100) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={padX - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-mono"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        <line
          x1={padX}
          y1={passY}
          x2={width - padX}
          y2={passY}
          stroke="#059669"
          strokeDasharray="4 4"
          strokeWidth="1.25"
        />
        <text
          x={width - padX}
          y={passY - 5}
          textAnchor="end"
          className="fill-emerald-700 text-[10px] font-mono"
        >
          60% Pass Line
        </text>

        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#0284c7"
            strokeWidth="2.5"
            points={polyline}
          />
        )}

        {points.map((p, idx) => (
          <g key={idx}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#0284c7" stroke="#ffffff" strokeWidth="2" />
            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              className="fill-slate-900 text-[10px] font-mono font-semibold"
            >
              {p.score}%
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function TeacherConsolePanel({
  user,
  teacherClassrooms,
  selectedTeacherClassroomId,
  setSelectedTeacherClassroomId,
  cohortEnrollments,
  cohortLessons,
  cohortExams,
  loadingTeacherData,
  onSignIn,
  onCreateClassroom,
  onJoinClassroom,
  onReviewExamAttempt,
}: {
  user: User | null;
  teacherClassrooms: ClassroomRecord[];
  selectedTeacherClassroomId: string;
  setSelectedTeacherClassroomId: (id: string) => void;
  cohortEnrollments: EnrollmentRecord[];
  cohortLessons: LessonProgressRecord[];
  cohortExams: ExamAttemptRecord[];
  loadingTeacherData: boolean;
  onSignIn: () => Promise<void>;
  onCreateClassroom: (
    title: string,
    level: QualificationLevel,
    customCode?: string
  ) => Promise<string>;
  onJoinClassroom: (code: string) => Promise<ClassroomRecord>;
  onReviewExamAttempt: (attemptId: string, note: string) => Promise<void>;
}) {
  const [newClassTitle, setNewClassTitle] = useState('');
  const [newClassCode, setNewClassCode] = useState('');
  const [newClassLevel, setNewClassLevel] = useState<QualificationLevel>('Level 2');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const selectedClassroom = teacherClassrooms.find(
    (c) => c.id === selectedTeacherClassroomId
  );

  const filteredEnrollments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cohortEnrollments.filter((student) =>
      !q || student.studentName.toLowerCase().includes(q)
    );
  }, [cohortEnrollments, searchQuery]);

  const cohortStats = useMemo(() => {
    const studentsCount = cohortEnrollments.length;
    const avgScore =
      studentsCount > 0
        ? Math.round(
            cohortEnrollments.reduce((acc, s) => acc + s.avgScore, 0) / studentsCount
          )
        : 0;
    const passedExams = cohortExams.filter((e) => e.passed).length;
    const passRate =
      cohortExams.length > 0
        ? Math.round((passedExams / cohortExams.length) * 100)
        : 0;
    const awaitingReview = cohortExams.filter((e) => e.status === 'submitted').length;

    const strandTotals: Record<CurriculumTopic, number[]> = {
      Number: [],
      'Measures & Shape': [],
      'Handling Data': [],
    };
    cohortLessons.forEach((l) => {
      if (l.masteryScore > 0) strandTotals[l.topic].push(l.masteryScore);
    });
    cohortExams.forEach((e) => {
      strandTotals.Number.push(e.topicBreakdown.number);
      strandTotals['Measures & Shape'].push(e.topicBreakdown.measures);
      strandTotals['Handling Data'].push(e.topicBreakdown.data);
    });

    const strands = (Object.keys(strandTotals) as CurriculumTopic[]).map((topic) => {
      const arr = strandTotals[topic];
      const avg =
        arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
      return { topic, avg, count: arr.length };
    });

    return { studentsCount, avgScore, passRate, awaitingReview, strands };
  }, [cohortEnrollments, cohortLessons, cohortExams]);

  if (!user) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
        <h3 className="text-xl font-semibold text-slate-900">
          Teacher Real-Time Cohort Console
        </h3>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Sign in with Google to create Functional Skills classrooms, share join codes with students, watch real-time submissions arrive, and mark exam feedback.
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="px-5 py-2.5 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassTitle.trim()) return;
    setCreateError(null);
    setCreating(true);
    try {
      await onCreateClassroom(newClassTitle, newClassLevel, newClassCode || undefined);
      setNewClassTitle('');
      setNewClassCode('');
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Unable to create classroom.');
    } finally {
      setCreating(false);
    }
  };

  const handleCopyCode = async () => {
    if (!selectedClassroom) return;
    try {
      await navigator.clipboard.writeText(selectedClassroom.id);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadCsv = () => {
    const header = [
      'Student Name',
      'Target Level',
      'Lessons Completed',
      'Total Lessons',
      'Exams Completed',
      'Average Score (%)',
      'Weakest Strand',
    ];
    const rows = cohortEnrollments.map((s) => [
      `"${s.studentName.replace(/"/g, '""')}"`,
      s.targetLevel,
      s.lessonsCompleted,
      LESSONS.length,
      s.examsCompleted,
      s.avgScore,
      `"${s.weakestTopic}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedTeacherClassroomId || 'cohort'}_analytics.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Active Teaching Cohort
              </h3>
              <p className="text-xs text-slate-500">
                Select a classroom to stream live student progress and exam submissions
              </p>
            </div>

            {selectedClassroom && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold text-sky-800 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors whitespace-nowrap"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copied {selectedClassroom.id}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Code: {selectedClassroom.id}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void onJoinClassroom(selectedClassroom.id)}
                  title="Enroll your current account to preview live student-to-teacher sync"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Enroll Self to Test
                </button>
              </div>
            )}
          </div>

          {teacherClassrooms.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 text-sm text-slate-600">
              You have not created a classroom cohort yet. Use the form on the right to create one and receive a shareable join code.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {teacherClassrooms.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setSelectedTeacherClassroomId(cls.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    cls.id === selectedTeacherClassroomId
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {cls.title} · {cls.level} ({cls.id})
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleCreateClass}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-3"
        >
          <h3 className="text-sm font-semibold text-slate-900">
            Create New Classroom Cohort
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={newClassTitle}
              onChange={(e) => setNewClassTitle(e.target.value)}
              placeholder="Cohort name (e.g. Tuesday L2)"
              required
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
            <input
              type="text"
              value={newClassCode}
              onChange={(e) => setNewClassCode(e.target.value.toUpperCase())}
              placeholder="Code (optional, e.g. FS2026)"
              className="px-3 py-2 text-xs font-mono uppercase border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['Entry 3', 'Level 1', 'Level 2'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setNewClassLevel(lvl)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    newClassLevel === lvl
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={creating || !newClassTitle.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:opacity-50 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              {creating ? 'Creating...' : 'Create Cohort'}
            </button>
          </div>
          {createError && <p className="text-xs text-red-700">{createError}</p>}
        </form>
      </div>

      {selectedClassroom && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
              <p className="text-xs text-slate-500">Enrolled Students</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900">
                {cohortStats.studentsCount}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
              <p className="text-xs text-slate-500">Cohort Average Score</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-sky-700">
                {cohortStats.avgScore}%
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
              <p className="text-xs text-slate-500">Cohort Exam Pass Rate</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900">
                {cohortStats.passRate}%
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
              <p className="text-xs text-slate-500">Awaiting Teacher Review</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-amber-700">
                {cohortStats.awaitingReview}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Cohort Strand Performance Heatmap
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {cohortStats.strands.map((st) => (
                <div key={st.topic} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-800">{st.topic}</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {st.count > 0 ? `${st.avg}% avg` : 'No attempts yet'}
                    </span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${st.avg}%` }}
                      className={`h-full transition-all duration-200 ${
                        st.avg >= 70
                          ? 'bg-emerald-600'
                          : st.avg >= 50
                          ? 'bg-sky-600'
                          : st.count > 0
                          ? 'bg-amber-600'
                          : 'bg-slate-200'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-slate-900">
                Live Student Roster
              </h3>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter students..."
                    className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>
                <button
                  type="button"
                  disabled={cohortEnrollments.length === 0}
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download CSV
                </button>
              </div>
            </div>

            {loadingTeacherData ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map((row) => (
                  <div key={row} className="h-10 bg-slate-100 rounded animate-pulse" />
                ))}
              </div>
            ) : filteredEnrollments.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <p className="text-sm font-medium text-slate-900">
                  No students enrolled in {selectedClassroom.id} yet
                </p>
                <p className="text-xs text-slate-500">
                  Share join code <span className="font-mono font-semibold text-slate-800">{selectedClassroom.id}</span> with learners, or click &ldquo;Enroll Self to Test&rdquo; above.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                    <tr>
                      <th className="py-3 px-6 font-medium">Student</th>
                      <th className="py-3 px-4 font-medium">Target</th>
                      <th className="py-3 px-4 font-medium text-right">Lessons</th>
                      <th className="py-3 px-4 font-medium text-right">Exams</th>
                      <th className="py-3 px-4 font-medium text-right">Avg Score</th>
                      <th className="py-3 px-6 font-medium">Priority Focus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredEnrollments.map((student) => (
                      <tr key={student.studentId} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-6 font-medium text-slate-900">
                          {student.studentName}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {student.targetLevel}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                          {student.lessonsCompleted}/{LESSONS.length}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                          {student.examsCompleted}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {student.avgScore}%
                        </td>
                        <td className="py-3.5 px-6 text-xs text-slate-600">
                          {student.weakestTopic}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Real-Time Exam Submissions &amp; Marking Queue
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {cohortExams.length} submissions
              </span>
            </div>

            {cohortExams.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Submitted student exam papers will stream in here automatically.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {cohortExams.map((attempt) => (
                  <div key={attempt.id} className="p-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {attempt.studentName} — {attempt.paperTitle}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
                          <span>{attempt.level}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {attempt.marksEarned}/{attempt.totalMarks} marks ({attempt.score}%)
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            Number {attempt.topicBreakdown.number}% / Measures {attempt.topicBreakdown.measures}% / Data {attempt.topicBreakdown.data}%
                          </span>
                        </div>
                      </div>

                      <div>
                        {attempt.status === 'reviewed' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" />
                            Reviewed
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-amber-700">
                            Awaiting Teacher Review
                          </span>
                        )}
                      </div>
                    </div>

                    {attempt.status === 'reviewed' ? (
                      <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <strong className="text-slate-900">Teacher Note: </strong>
                        {attempt.teacherNote || 'Marked complete'}
                      </p>
                    ) : (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={reviewNotes[attempt.id] ?? ''}
                          onChange={(e) =>
                            setReviewNotes((prev) => ({
                              ...prev,
                              [attempt.id]: e.target.value,
                            }))
                          }
                          maxLength={500}
                          placeholder="Add formative feedback for this student (e.g., Revise unit conversions)..."
                          className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                        />
                        <button
                          type="button"
                          disabled={reviewingId === attempt.id}
                          onClick={async () => {
                            setReviewingId(attempt.id);
                            try {
                              await onReviewExamAttempt(
                                attempt.id,
                                reviewNotes[attempt.id] ?? 'Well done. Keep practising.'
                              );
                            } finally {
                              setReviewingId(null);
                            }
                          }}
                          className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
                        >
                          {reviewingId === attempt.id
                            ? 'Saving...'
                            : 'Mark as Reviewed'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

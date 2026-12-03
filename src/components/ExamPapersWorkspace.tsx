import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  Flag,
  Lock,
  Play,
  XCircle,
} from 'lucide-react';
import { EXAM_PAPERS } from '../data/curriculum';
import type {
  CurriculumTopic,
  ExamAttemptRecord,
  ExamPaperDefinition,
  QualificationLevel,
  TopicBreakdown,
} from '../types';

interface ExamPapersWorkspaceProps {
  examAttempts: ExamAttemptRecord[];
  onSubmitExam: (params: {
    paperId: string;
    paperTitle: string;
    level: QualificationLevel;
    score: number;
    marksEarned: number;
    totalMarks: number;
    durationSeconds: number;
    passed: boolean;
    topicBreakdown: TopicBreakdown;
  }) => Promise<void>;
  onNavigateAnalytics: () => void;
}

export function ExamPapersWorkspace({
  examAttempts,
  onSubmitExam,
  onNavigateAnalytics,
}: ExamPapersWorkspaceProps) {
  const [levelFilter, setLevelFilter] = useState<QualificationLevel | 'All'>('All');
  const [activePaperId, setActivePaperId] = useState<string | null>(null);

  const filteredPapers = useMemo(() => {
    return EXAM_PAPERS.filter(
      (p) => levelFilter === 'All' || p.level === levelFilter
    );
  }, [levelFilter]);

  const activePaper = useMemo(
    () => EXAM_PAPERS.find((p) => p.id === activePaperId) ?? null,
    [activePaperId]
  );

  if (activePaper) {
    return (
      <ActiveExamRunner
        paper={activePaper}
        onExit={() => setActivePaperId(null)}
        onSubmitExam={onSubmitExam}
        onNavigateAnalytics={onNavigateAnalytics}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-sky-700">Sample Exam Papers</p>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            Timed Functional Skills Mock Papers
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Practice realistic Section A (Non-Calculator) and Section B (Calculator) papers with automatic marking and strand-level diagnostics.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPapers.map((paper) => {
          const prior = examAttempts.filter((a) => a.paperId === paper.id);
          const bestAttempt = prior.reduce<ExamAttemptRecord | null>(
            (best, cur) => (!best || cur.score > best.score ? cur : best),
            null
          );

          return (
            <article
              key={paper.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6 hover:border-slate-300 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium text-slate-800">{paper.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {paper.calculatorAllowed
                      ? 'Calculator Allowed'
                      : 'Non-Calculator'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{paper.durationMinutes} mins</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{paper.totalMarks} marks</span>
                </div>

                <h3 className="text-xl font-semibold text-slate-900">
                  {paper.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {paper.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-500">
                  {bestAttempt ? (
                    <span>
                      Best Score:{' '}
                      <strong className="font-mono tabular-nums text-slate-900">
                        {bestAttempt.score}%
                      </strong>{' '}
                      ({bestAttempt.passed ? 'Passed' : 'Needs Review'})
                    </span>
                  ) : (
                    <span>Pass threshold: {paper.passMarkPercent}% · {paper.questions.length} questions</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setActivePaperId(paper.id)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-4 h-4" />
                  {bestAttempt ? 'Retake Sample Paper' : 'Start Sample Paper'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

interface GradedReport {
  marksEarned: number;
  totalMarks: number;
  score: number;
  passed: boolean;
  durationSeconds: number;
  topicBreakdown: TopicBreakdown;
  questionResults: {
    questionId: string;
    isCorrect: boolean;
    marksEarned: number;
  }[];
}

function ActiveExamRunner({
  paper,
  onExit,
  onSubmitExam,
  onNavigateAnalytics,
}: {
  paper: ExamPaperDefinition;
  onExit: () => void;
  onSubmitExam: ExamPapersWorkspaceProps['onSubmitExam'];
  onNavigateAnalytics: () => void;
}) {
  const totalSeconds = paper.durationMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [scratchpads, setScratchpads] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [showCalculator, setShowCalculator] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [report, setReport] = useState<GradedReport | null>(null);

  useEffect(() => {
    if (report) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [report]);

  const currentQuestion = paper.questions[currentIdx];

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const evaluatePaper = async () => {
    const durationSeconds = Math.max(1, totalSeconds - secondsLeft);
    const topicSums: Record<CurriculumTopic, { earned: number; total: number }> = {
      Number: { earned: 0, total: 0 },
      'Measures & Shape': { earned: 0, total: 0 },
      'Handling Data': { earned: 0, total: 0 },
    };

    const questionResults = paper.questions.map((q) => {
      topicSums[q.topic].total += q.marks;
      const raw = (answers[q.id] ?? '').trim();
      let correct = false;
      if (raw) {
        if (q.inputType === 'choice') {
          correct = raw === String(q.correctAnswer);
        } else {
          const parsed = Number(raw.replace(/[£€,%]/g, '').trim());
          if (!Number.isNaN(parsed)) {
            correct = Math.abs(parsed - Number(q.correctAnswer)) <= (q.tolerance ?? 0.01);
          }
        }
      }
      const earned = correct ? q.marks : 0;
      topicSums[q.topic].earned += earned;
      return {
        questionId: q.id,
        isCorrect: correct,
        marksEarned: earned,
      };
    });

    const marksEarned = questionResults.reduce((acc, r) => acc + r.marksEarned, 0);
    const score = Math.round((marksEarned / paper.totalMarks) * 100);
    const passed = score >= paper.passMarkPercent;

    const topicBreakdown: TopicBreakdown = {
      number:
        topicSums.Number.total > 0
          ? Math.round((topicSums.Number.earned / topicSums.Number.total) * 100)
          : 100,
      measures:
        topicSums['Measures & Shape'].total > 0
          ? Math.round(
              (topicSums['Measures & Shape'].earned /
                topicSums['Measures & Shape'].total) *
                100
            )
          : 100,
      data:
        topicSums['Handling Data'].total > 0
          ? Math.round(
              (topicSums['Handling Data'].earned / topicSums['Handling Data'].total) * 100
            )
          : 100,
    };

    setSubmitting(true);
    try {
      await onSubmitExam({
        paperId: paper.id,
        paperTitle: paper.title,
        level: paper.level,
        score,
        marksEarned,
        totalMarks: paper.totalMarks,
        durationSeconds,
        passed,
        topicBreakdown,
      });
      setReport({
        marksEarned,
        totalMarks: paper.totalMarks,
        score,
        passed,
        durationSeconds,
        topicBreakdown,
        questionResults,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (report) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Exam Papers
            </button>
            <h2 className="text-2xl font-semibold text-slate-900">
              Exam Mark Report: {paper.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onNavigateAnalytics}
            className="px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
          >
            View Live Analytics
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
            <p className="text-xs text-slate-500">Overall Score</p>
            <p className="text-3xl font-semibold font-mono tabular-nums text-slate-900">
              {report.score}%
            </p>
            <p className="text-xs font-mono tabular-nums text-slate-600">
              {report.marksEarned} / {report.totalMarks} marks
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
            <p className="text-xs text-slate-500">Qualification Result</p>
            <div className="flex items-center gap-2 pt-1">
              {report.passed ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  <span className="text-lg font-semibold text-emerald-800">
                    Pass Achieved
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-700" />
                  <span className="text-lg font-semibold text-red-800">
                    Needs Practice
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Threshold: {paper.passMarkPercent}%
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
            <p className="text-xs text-slate-500">Time Taken</p>
            <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900">
              {formatTime(report.durationSeconds)}
            </p>
            <p className="text-xs text-slate-500">
              Allowed: {paper.durationMinutes} mins
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
            <p className="text-xs text-slate-500">Strand Breakdown</p>
            <div className="text-xs font-mono tabular-nums space-y-1">
              <div className="flex justify-between">
                <span className="font-sans text-slate-600">Number</span>
                <span className="font-semibold text-slate-900">{report.topicBreakdown.number}%</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-slate-600">Measures</span>
                <span className="font-semibold text-slate-900">{report.topicBreakdown.measures}%</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-slate-600">Data</span>
                <span className="font-semibold text-slate-900">{report.topicBreakdown.data}%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {paper.questions.map((q) => {
            const res = report.questionResults.find((r) => r.questionId === q.id);
            const userAnswer = answers[q.id]?.trim() || 'No answer given';
            return (
              <div key={q.id} className="p-6 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-900">
                      Question {q.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{q.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.scenario}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    {res?.isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        {q.marks}/{q.marks} marks
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-700">
                        <XCircle className="w-4 h-4" />
                        0/{q.marks} marks
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-sm font-medium text-slate-900">{q.prompt}</p>
                <div className="flex flex-wrap gap-6 text-xs text-slate-600 pt-1">
                  <span>
                    Your answer:{' '}
                    <strong className="font-mono text-slate-900">{userAnswer}</strong>
                  </span>
                  <span>
                    Mark scheme answer:{' '}
                    <strong className="font-mono text-emerald-800">
                      {q.unitPrefix ?? ''}
                      {q.correctAnswer}
                      {q.unitSuffix ? ` ${q.unitSuffix}` : ''}
                    </strong>
                  </span>
                </div>
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <strong className="text-slate-900">Worked Solution: </strong>
                  {q.workedSolution}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Exit Paper
          </button>
          <div>
            <h2 className="text-base font-semibold text-slate-900">{paper.title}</h2>
            <p className="text-xs text-slate-500">
              {paper.level} · {paper.totalMarks} marks
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {paper.calculatorAllowed ? (
            <button
              type="button"
              onClick={() => setShowCalculator((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                showCalculator
                  ? 'bg-sky-50 border-sky-600 text-sky-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              {showCalculator ? 'Hide Calculator' : 'On-Screen Calculator'}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg whitespace-nowrap">
              <Lock className="w-3.5 h-3.5" />
              Non-Calculator Section
            </span>
          )}

          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono tabular-nums text-sm font-semibold whitespace-nowrap ${
              secondsLeft < 180
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatTime(secondsLeft)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-slate-900">
                Question {currentQuestion.number} of {paper.questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.topic}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{currentQuestion.marks} marks</span>
            </div>

            <button
              type="button"
              onClick={() =>
                setFlagged((prev) => ({
                  ...prev,
                  [currentQuestion.id]: !prev[currentQuestion.id],
                }))
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                flagged[currentQuestion.id]
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              {flagged[currentQuestion.id] ? 'Flagged' : 'Flag Question'}
            </button>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-medium text-sky-700">
              Context: {currentQuestion.scenario}
            </p>
            <p className="text-lg font-medium text-slate-900 leading-relaxed">
              {currentQuestion.prompt}
            </p>

            <div className="pt-2 space-y-2">
              <label className="block text-xs font-medium text-slate-600">
                Final Answer
              </label>
              <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white focus-within:ring-2 focus-within:ring-sky-600 focus-within:border-sky-600 overflow-hidden">
                {currentQuestion.unitPrefix && (
                  <span className="px-3 py-2 bg-slate-50 border-r border-slate-200 text-sm font-mono text-slate-600">
                    {currentQuestion.unitPrefix}
                  </span>
                )}
                <input
                  type="text"
                  inputMode="decimal"
                  value={answers[currentQuestion.id] ?? ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQuestion.id]: e.target.value,
                    }))
                  }
                  placeholder="Enter value"
                  className="px-3 py-2 text-base font-mono tabular-nums w-52 focus:outline-none"
                />
                {currentQuestion.unitSuffix && (
                  <span className="px-3 py-2 bg-slate-50 border-l border-slate-200 text-sm font-mono text-slate-600">
                    {currentQuestion.unitSuffix}
                  </span>
                )}
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <label className="block text-xs font-medium text-slate-600">
                Working Out / Method Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={scratchpads[currentQuestion.id] ?? ''}
                onChange={(e) =>
                  setScratchpads((prev) => ({
                    ...prev,
                    [currentQuestion.id]: e.target.value,
                  }))
                }
                placeholder="Show your working steps here..."
                className="w-full border border-slate-200 rounded-lg p-3 text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Previous
            </button>

            {currentIdx < paper.questions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIdx((i) => Math.min(paper.questions.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800"
              >
                Next Question
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={evaluatePaper}
                className="px-5 py-2 text-xs font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:opacity-50"
              >
                {submitting ? 'Marking Paper...' : 'Submit Exam Paper'}
              </button>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Question Map</h3>
            <div className="grid grid-cols-4 gap-2">
              {paper.questions.map((q, idx) => {
                const hasAns = !!(answers[q.id] ?? '').trim();
                const isFlagged = !!flagged[q.id];
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`py-2 text-xs font-mono tabular-nums rounded-lg border transition-colors ${
                      idx === currentIdx
                        ? 'bg-slate-900 text-white border-slate-900'
                        : isFlagged
                        ? 'bg-amber-50 text-amber-900 border-amber-300'
                        : hasAns
                        ? 'bg-sky-50 text-sky-900 border-sky-200'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    Q{q.number}
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Answered:{' '}
                <strong className="font-mono tabular-nums text-slate-900">
                  {
                    paper.questions.filter((q) => !!(answers[q.id] ?? '').trim())
                      .length
                  }
                  /{paper.questions.length}
                </strong>
              </span>
              <button
                type="button"
                disabled={submitting}
                onClick={evaluatePaper}
                className="font-medium text-sky-700 hover:text-sky-900"
              >
                Finish &amp; Mark Now
              </button>
            </div>
          </div>

          {paper.calculatorAllowed && showCalculator && <StandardCalculator />}
        </aside>
      </div>
    </div>
  );
}

function StandardCalculator() {
  const [display, setDisplay] = useState('0');
  const [pendingOp, setPendingOp] = useState<string | null>(null);
  const [storedVal, setStoredVal] = useState<number | null>(null);
  const [freshInput, setFreshInput] = useState(true);

  const pressDigit = (d: string) => {
    if (freshInput) {
      setDisplay(d === '.' ? '0.' : d);
      setFreshInput(false);
    } else if (d === '.' && display.includes('.')) {
      return;
    } else {
      setDisplay((prev) => (prev === '0' && d !== '.' ? d : prev + d));
    }
  };

  const applyPending = (a: number, b: number, op: string): number => {
    if (op === '+') return a + b;
    if (op === '-') return a - b;
    if (op === '×') return a * b;
    if (op === '÷') return b === 0 ? 0 : a / b;
    return b;
  };

  const pressOp = (op: string) => {
    const current = Number(display);
    if (storedVal !== null && pendingOp && !freshInput) {
      const result = applyPending(storedVal, current, pendingOp);
      setStoredVal(result);
      setDisplay(String(Number(result.toFixed(6))));
    } else {
      setStoredVal(current);
    }
    setPendingOp(op);
    setFreshInput(true);
  };

  const pressEquals = () => {
    if (storedVal === null || !pendingOp) return;
    const current = Number(display);
    const result = applyPending(storedVal, current, pendingOp);
    setDisplay(String(Number(result.toFixed(6))));
    setStoredVal(null);
    setPendingOp(null);
    setFreshInput(true);
  };

  const clearAll = () => {
    setDisplay('0');
    setStoredVal(null);
    setPendingOp(null);
    setFreshInput(true);
  };

  const keys = [
    '7', '8', '9', '÷',
    '4', '5', '6', '×',
    '1', '2', '3', '-',
    '0', '.', '=', '+',
  ];

  return (
    <div className="bg-slate-900 text-white rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Standard Calculator</span>
        <button
          type="button"
          onClick={clearAll}
          className="text-slate-300 hover:text-white font-mono"
        >
          AC
        </button>
      </div>
      <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-right font-mono tabular-nums text-xl overflow-x-auto">
        {display}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              if (k === '=') pressEquals();
              else if (['+', '-', '×', '÷'].includes(k)) pressOp(k);
              else pressDigit(k);
            }}
            className={`py-2 rounded-lg font-mono text-sm font-medium transition-colors ${
              k === '='
                ? 'bg-sky-600 hover:bg-sky-500 text-white'
                : ['+', '-', '×', '÷'].includes(k)
                ? 'bg-slate-800 hover:bg-slate-700 text-sky-300'
                : 'bg-slate-800/60 hover:bg-slate-700 text-white'
            }`}
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { ArrowRight, BookOpen, Calculator, LineChart } from 'lucide-react';
import { EXAM_PAPERS, LESSON_IMAGES, LESSONS } from '../data/curriculum';
import heroWorkbenchImg from '../assets/images/hero_maths_workbench_1796300823869.jpg';
import type { CurriculumTopic, QualificationLevel } from '../types';

interface OverviewSectionProps {
  targetLevel: QualificationLevel;
  studentSummary: {
    completedLessons: number;
    totalLessons: number;
    examsTaken: number;
    examsPassed: number;
    avgScore: number;
    passRate: number;
    weakestTopic: string;
  };
  onExploreLessons: (topic?: CurriculumTopic) => void;
  onExploreExams: () => void;
  onOpenAnalytics: () => void;
}

const STRAND_CARDS: {
  topic: CurriculumTopic;
  subtitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    topic: 'Number',
    subtitle: 'Percentages, Ratio & Workplace Finance',
    description:
      'Practice trade discounts, VAT multipliers, ratio scaling, compound interest, and non-calculator arithmetic.',
    icon: Calculator,
  },
  {
    topic: 'Measures & Shape',
    subtitle: 'Composite Area, Scale Plans & Capacity',
    description:
      'Explore interactive L-shaped floorplans, metric conversions, cylinder volumes, and wastage allowances.',
    icon: BookOpen,
  },
  {
    topic: 'Handling Data',
    subtitle: 'Averages, Probability & Two-Way Tables',
    description:
      'Investigate how outliers affect the mean, calculate grouped estimates, and test experimental probability.',
    icon: LineChart,
  },
];

export function OverviewSection({
  targetLevel,
  studentSummary,
  onExploreLessons,
  onExploreExams,
  onOpenAnalytics,
}: OverviewSectionProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <div className="space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-8 lg:p-10 space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-medium text-sky-700">
              UK Functional Skills Maths · Entry 3, Level 1 &amp; Level 2
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.4rem)] font-semibold tracking-tight leading-[1.08] text-slate-900 text-balance">
              Master practical maths through live visual labs and real exam papers.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Explore interactive simulations for percentages, scale geometry, and data handling, sit timed Section A and B mock papers, and stream performance analytics directly to students and teachers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onExploreLessons()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Start Interactive Lesson
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onExploreExams}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Take Sample Exam ({EXAM_PAPERS.length} Papers)
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[300px]">
          {!heroImgError ? (
            <img
              src={heroWorkbenchImg}
              alt="Precision drafting tools, brass compass, and geometric ratio sketches on a study desk"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-slate-100 text-slate-500">
              <Calculator className="w-10 h-10 mb-2 text-slate-400" />
              <span className="text-sm font-medium">NumberCraft Study Workbench</span>
            </div>
          )}
        </div>
      </section>

      <section
        aria-label="Live progress summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">Lessons Mastered</p>
          <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {studentSummary.completedLessons} / {studentSummary.totalLessons}
          </p>
          <p className="text-xs text-slate-500">Interactive lab modules</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">Average Score</p>
          <p className="text-2xl font-semibold font-mono tabular-nums text-sky-700">
            {studentSummary.avgScore}%
          </p>
          <p className="text-xs text-slate-500">Across completed work</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">Sample Exam Pass Rate</p>
          <p className="text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {studentSummary.passRate}%
          </p>
          <p className="text-xs text-slate-500">
            {studentSummary.examsTaken} papers submitted
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAnalytics}
          className="text-left bg-white border border-slate-200 rounded-xl p-5 space-y-1 hover:border-slate-300 transition-colors"
        >
          <p className="text-xs text-slate-500">Active Target &amp; Analytics</p>
          <p className="text-2xl font-semibold text-slate-900">{targetLevel}</p>
          <p className="text-xs font-medium text-sky-700">
            Open student &amp; teacher analytics →
          </p>
        </button>
      </section>

      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-sky-700">Curriculum Strands</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              Three Core Functional Skills Domains
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onExploreLessons()}
            className="text-xs font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap"
          >
            Browse all {LESSONS.length} interactive lessons →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STRAND_CARDS.map((card) => {
            const count = LESSONS.filter((l) => l.topic === card.topic).length;
            const imgSrc = LESSON_IMAGES[card.topic];
            const Icon = card.icon;
            return (
              <article
                key={card.topic}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
              >
                <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                  <img
                    src={imgSrc}
                    alt={card.subtitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{card.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{count} interactive labs</span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {card.subtitle}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onExploreLessons(card.topic)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-sky-700 hover:text-sky-900 pt-2"
                  >
                    <Icon className="w-4 h-4" />
                    Explore {card.topic} Labs
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export type QualificationLevel = 'Entry 3' | 'Level 1' | 'Level 2';

export type CurriculumTopic = 'Number' | 'Measures & Shape' | 'Handling Data';

export type SimulationKind =
  | 'percentage_vat'
  | 'ratio_mixer'
  | 'area_floorplan'
  | 'cylinder_volume'
  | 'averages_explorer'
  | 'probability_table';

export interface LessonChallenge {
  id: string;
  prompt: string;
  hint: string;
  inputType: 'number' | 'choice';
  unitPrefix?: string;
  unitSuffix?: string;
  choices?: string[];
  correctAnswer: string | number;
  tolerance?: number;
  marks: number;
  workedSolution: string;
}

export interface LessonDefinition {
  id: string;
  title: string;
  topic: CurriculumTopic;
  level: QualificationLevel;
  durationMinutes: number;
  summary: string;
  learningObjective: string;
  formulaLabel: string;
  simulationKind: SimulationKind;
  challenges: LessonChallenge[];
}

export interface ExamQuestion {
  id: string;
  number: number;
  topic: CurriculumTopic;
  marks: number;
  scenario: string;
  prompt: string;
  inputType: 'number' | 'choice';
  unitPrefix?: string;
  unitSuffix?: string;
  choices?: string[];
  correctAnswer: string | number;
  tolerance?: number;
  workedSolution: string;
}

export interface ExamPaperDefinition {
  id: string;
  title: string;
  level: QualificationLevel;
  calculatorAllowed: boolean;
  durationMinutes: number;
  totalMarks: number;
  passMarkPercent: number;
  description: string;
  questions: ExamQuestion[];
}

export interface TopicBreakdown {
  number: number;
  measures: number;
  data: number;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  targetLevel: QualificationLevel;
  activeClassroomId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClassroomRecord {
  id: string;
  title: string;
  level: QualificationLevel;
  teacherId: string;
  teacherName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnrollmentRecord {
  classroomId: string;
  teacherId: string;
  studentId: string;
  studentName: string;
  targetLevel: QualificationLevel;
  lessonsCompleted: number;
  examsCompleted: number;
  avgScore: number;
  weakestTopic: string;
  joinedAt?: unknown;
  lastActiveAt?: unknown;
}

export interface LessonProgressRecord {
  id: string;
  studentId: string;
  studentName: string;
  classroomId: string;
  teacherId: string;
  lessonId: string;
  topic: CurriculumTopic;
  level: QualificationLevel;
  completedSteps: number;
  totalSteps: number;
  masteryScore: number;
  status: 'in_progress' | 'completed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ExamAttemptRecord {
  id: string;
  studentId: string;
  studentName: string;
  classroomId: string;
  teacherId: string;
  paperId: string;
  paperTitle: string;
  level: QualificationLevel;
  score: number;
  marksEarned: number;
  totalMarks: number;
  durationSeconds: number;
  passed: boolean;
  topicBreakdown: TopicBreakdown;
  status: 'submitted' | 'reviewed';
  teacherNote: string;
  submittedAt?: unknown;
  updatedAt?: unknown;
}

export type AppSection = 'overview' | 'lessons' | 'exams' | 'analytics';

export type SimulatorId =
  | 'notation-anatomy'
  | 'recursion-stack'
  | 'mesin-kata'
  | 'linked-list'
  | 'recursive-list'
  | 'binary-tree'
  | 'bst'
  | 'graph-reps'
  | 'multilist-topo'
  | 'complexity'
  | 'os-memory'
  | 'os-virtual-memory'
  | 'os-mass-storage'
  | 'os-io-systems'
  | 'os-fs-interface'
  | 'os-fs-implementation'
  | 'os-protection'
  | 'os-security';

export type CourseTheme = 'teal' | 'cobalt';

export interface NotationBlock {
  id: string;
  title: string;
  subtitle?: string;
  code: string;
  caption?: string;
  badge?: string;
  variant?: 'default' | 'uas-pattern' | 'comparison';
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
  footnote?: string;
}

export interface GlossaryItem {
  term: string;
  meaning: string;
}

export interface ChapterSection {
  id: string;
  title: string;
  analogy?: string;
  paragraphs: string[];
  bulletPoints?: string[];
  notations?: NotationBlock[];
  tables?: ComparisonTable[];
  examTraps?: {
    title: string;
    detail: string;
  }[];
  glossary?: GlossaryItem[];
}

export interface Chapter {
  id: string;
  number: string;
  shortTitle: string;
  title: string;
  sourceSlides: string[];
  uasBadge?: string;
  intinyaGini: [string, string, string];
  simulatorId: SimulatorId;
  simulatorTitle: string;
  simulatorCaption: string;
  sections: ChapterSection[];
}

export type QuestionType = 'multiple-choice' | 'trace-input' | 'essay-rubric';

export interface RubricCriterion {
  id: string;
  label: string;
  points: number;
}

export interface UasQuestion {
  id: string;
  chapterId: string;
  sectionId: string;
  chapterLabel: string;
  isPastUas?: boolean;
  pastUasLabel?: string;
  type: QuestionType;
  difficulty: 'Dasar' | 'Menengah' | 'UAS Asli';
  prompt: string;
  notationSnippet?: string;
  hint: string;
  explanation: string;
  // multiple-choice
  options?: string[];
  correctOptionIndex?: number;
  // trace-input
  acceptedAnswers?: string[];
  inputPlaceholder?: string;
  inputFormatHint?: string;
  // essay-rubric
  referenceSolution?: string;
  rubric?: RubricCriterion[];
}

export interface CourseData {
  id: string;
  slug: string;
  code: string;
  name: string;
  institution: string;
  semesterInfo: string;
  tagline: string;
  accentTheme?: CourseTheme;
  codeBlockDefaultBadge?: string;
  uasBadgeText?: string;
  uasSummaryText?: string;
  uasExamNote?: string;
  essayDraftLabel?: string;
  essayDraftTip?: string;
  essayDraftPlaceholder?: string;
  referenceSolutionTitle?: string;
  chapters: Chapter[];
  uasQuestions: UasQuestion[];
}

export interface UasAttemptSummary {
  timestamp: string;
  mode: 'study' | 'exam';
  scorePercent: number;
  earnedPoints: number;
  totalPoints: number;
  durationSeconds: number;
  chapterBreakdown: Record<string, { earned: number; total: number; label: string }>;
}

export interface CourseProgress {
  understoodSections: string[];
  essayDrafts: Record<string, string>;
  lastAttempt?: UasAttemptSummary;
}

export type SubjectId = 'math' | 'physics' | 'chemistry' | 'biology' | 'english';
export type BookId = 'b1' | 'b2' | 'b3' | 'xb1' | 'xb2' | 'xb3';
export type QuestionType = 'single' | 'multi' | 'fill' | 'essay';
export type DifficultyTier = 'basic' | 'mid' | 'hard';
export type PhysicsSimId = 'chase' | 'slope' | 'vertical' | 'projectile' | 'circular' | 'efield';
export type ThemeMode = 'paper' | 'charcoal';
export type DailyMinutes = 30 | 60 | 90;
export type ReviewCycleDays = 3 | 5 | 7;
export type UnitBucket = 'unlearned' | 'due' | 'consolidating' | 'mastered';
export type DiagStatus = 'unknown' | 'weak' | 'shaky' | 'solid';
export type AlbumOwner = 'mine' | 'partner';
export type GradeId = 'g1' | 'g2' | 'g3';
export type ProfileSlot = 'primary' | 'partnerLocal';
export type TabId =
  | 'study'
  | 'elite'
  | 'boost'
  | 'physics'
  | 'math60'
  | 'mistakes'
  | 'exams'
  | 'partner'
  | 'albums'
  | 'settings';

export type VocabMastery = 'unseen' | 'learning' | 'known';

export type ErrorReason =
  | '概念不清'
  | '公式记混'
  | '计算粗心'
  | '审题漏条件'
  | '思路卡壳'
  | '时间不够';

export const ERROR_REASONS: ErrorReason[] = [
  '概念不清',
  '公式记混',
  '计算粗心',
  '审题漏条件',
  '思路卡壳',
  '时间不够',
];

export const EBBINGHAUS_INTERVALS = [1, 2, 4, 7, 15] as const;

export const TIER_META: Record<
  DifficultyTier,
  { label: string; boostFactor: number; desc: string }
> = {
  basic: { label: '基础送分', boostFactor: 1.5, desc: '优先抢回，见效最快' },
  mid: { label: '中档拉分', boostFactor: 1.2, desc: '400→211 核心提分区' },
  hard: { label: '压轴拔高', boostFactor: 0.6, desc: '稳住中基础后再攻克' },
};

export const DAILY_MINUTE_TO_UNITS: Record<DailyMinutes, number> = {
  30: 2,
  60: 4,
  90: 6,
};

export interface BiliVideo {
  bv: string;
  title: string;
  teacher: string;
}

export interface WorkedExample {
  id: string;
  tag: string;
  source?: string;
  prompt: string;
  firstReaction: string;
  steps: string[];
  pitfall: string;
}

export interface RubricStep {
  label: string;
  points: number;
}

export interface PracticeQuestion {
  id: string;
  type: QuestionType;
  tier: DifficultyTier;
  sourceTag?: string;
  prompt: string;
  options?: { key: string; text: string }[];
  /** For single: 'A'; for multi: 'AC' (sorted uppercase keys); for fill: canonical string; for essay: summary answer */
  answer: string;
  /** Alternative accepted answers for fill-in-the-blank */
  acceptAlternatives?: string[];
  /** Rubric scoring items for essay self-evaluation */
  rubric?: RubricStep[];
  /** Max points (default: single 5, multi 6, fill 5, essay sum(rubric)) */
  points?: number;
  explanation: string;
  pitfall?: string;
}

export interface EliteQuestion extends PracticeQuestion {
  subject: SubjectId;
  unitId: string;
  province: string;
  school: string;
  examFocus: string;
}

export interface VocabEntry {
  word: string;
  pos: string;
  meaning: string;
  tier: 'core' | 'gaokao' | 'sprint';
  derivatives: string[];
}

export interface PolysemyEntry {
  word: string;
  pos: string;
  commonMeaning: string;
  examMeaning: string;
  exampleEn: string;
  exampleZh: string;
}

export interface GrammarLesson {
  id: string;
  level: number;
  levelBadge: string;
  title: string;
  plainIntro: string;
  formulaTable: Array<{ label: string; rule: string; example: string }>;
  commonErrors: Array<{ wrong: string; right: string; why: string }>;
  mnemonic: string;
  miniQuiz: Array<{
    id: string;
    prompt: string;
    options: { key: string; text: string }[];
    answer: string;
    chineseSkeleton: string;
  }>;
}

export interface WritingUpgradeItem {
  id: string;
  category: string;
  basicExpr: string;
  advancedExpr: string;
  zhMeaning: string;
  sampleEn: string;
  sampleZh: string;
}

export interface AdvancedPatternItem {
  id: string;
  name: string;
  scoreImpact: string;
  structure: string;
  usageTip: string;
  exampleEn: string;
  exampleZh: string;
}

export interface WritingGenreTemplate {
  id: string;
  genre: string;
  opening: string;
  bodyConnectors: string;
  closing: string;
  pitfall: string;
}

export interface EmotionPackItem {
  emotion: string;
  basicWord: string;
  advancedPhrases: string[];
  actionSentence: string;
  zh: string;
}

export interface ChemFlowStage {
  stage: number;
  title: string;
  goal: string;
  commonOps: Array<{ op: string; purpose: string; scorePhrase: string }>;
  pitfalls: string[];
}

export interface ChemFlowCase {
  id: string;
  title: string;
  sourceTag: string;
  rawMaterial: string;
  targetProduct: string;
  flowSteps: string[];
  keyEquations: string[];
  highFreqQA: Array<{ q: string; a: string }>;
}

export interface ChemCompoundCard {
  id: string;
  formula: string;
  name: string;
  alias?: string;
  category: '金属及化合物' | '非金属及化合物' | '核心有机物';
  appearance: string;
  solubility: string;
  keyReactions: string[];
  identification: string;
  examTrap: string;
}

export interface BioMemoItem {
  id: string;
  book: BookId;
  topic: string;
  /** Wrap key recall terms in {{...}} for interactive cloze self-test mode */
  statement: string;
  freq: '高频必背' | '教材黑体字' | '易错长句';
}

export interface BioPatternGuide {
  id: string;
  title: string;
  examWeight: string;
  recognizeSignal: string;
  threeStepMethod: string[];
  standardPhrases: string[];
  classicTrap: string;
}

export interface MathPhyRescueItem {
  id: string;
  subject: 'math' | 'physics';
  tag: string;
  title: string;
  formulaOrRule: string;
  examTrick: string;
  pitfall: string;
}

export interface MicroUnit {
  id: string;
  subject: SubjectId;
  book: BookId;
  chapter: string;
  title: string;
  minutes: number;
  targetScoreTip: string;
  keywords: string[];
  formulas: string[];
  pitfalls: string[];
  mnemonic: string;
  videos: BiliVideo[];
  simId?: PhysicsSimId;
  examples: WorkedExample[];
  questions: PracticeQuestion[];
}

export interface UnitProgress {
  unitId: string;
  reviewCount: number;
  lastReviewedDate: string; // YYYY-MM-DD
  nextReviewDate: string; // YYYY-MM-DD
  bestAccuracy: number; // 0..100
  lastAccuracy: number; // 0..100
  attempts: number;
  manualMastered?: boolean;
}

export interface MathDiagPoint {
  id: string; // m60-01 .. m60-60
  index: number; // 1..60
  chapter: string;
  title: string;
  formula: string;
  pitfall: string;
  gaokaoFreq: '高频必考' | '中频常考' | '易错拉分';
  unitId: string;
}

export interface MistakeItem {
  id: string;
  subject: SubjectId;
  unitId?: string;
  questionId?: string;
  sourceTag?: string;
  prompt: string;
  answer: string;
  analysis: string;
  errorReason: ErrorReason;
  stage: number; // 0..4 => EBBINGHAUS_INTERVALS[stage], 5 => mastered
  createdAt: string; // YYYY-MM-DD
  lastReviewedDate: string; // YYYY-MM-DD
  nextReviewDate: string; // YYYY-MM-DD
  photoId?: string;
}

export interface ExamMistakeEntry {
  id: string;
  questionNo: string;
  description: string;
  lostScore: number;
  tier: DifficultyTier;
  errorReason: ErrorReason;
  unitId?: string;
}

export interface ExamRecord {
  id: string;
  subject: SubjectId;
  title: string;
  date: string; // YYYY-MM-DD
  totalScore: number;
  obtainedScore: number;
  targetScore: number;
  photoIds: string[];
  mistakes: ExamMistakeEntry[];
}

export interface AlbumPhotoMeta {
  id: string; // Also key in IndexedDB
  owner: AlbumOwner;
  subject: SubjectId;
  grade: GradeId;
  note: string;
  createdAt: string; // ISO string
  width?: number;
  height?: number;
}

export interface PkChallengeItem {
  id: string;
  subject: SubjectId;
  unitId?: string;
  questionId?: string;
  prompt: string;
  answer: string;
  analysis: string;
  options?: { key: string; text: string }[];
  type: QuestionType;
}

export interface PartnerPkSnapshot {
  nickname: string;
  updatedAt: string;
  streakDays: number;
  todayMinutes: number;
  totalCompletedUnits: number;
  totalMasteredUnits: number;
  subjectCompleted: Record<SubjectId, number>;
  avgExamRate: number; // 0..100
  challengeQuestions: PkChallengeItem[];
}

export interface StudyProfile {
  nickname: string;
  targetSchool: string;
  targetScore: number;
  dailyMinutes: DailyMinutes;
  reviewCycleDays: ReviewCycleDays;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  todayMinutesDone: number;
  todayUnitsDone: string[];
  unitProgress: Record<string, UnitProgress>;
  math60Status: Record<string, DiagStatus>;
  mistakes: MistakeItem[];
  exams: ExamRecord[];
  partnerSnapshot?: PartnerPkSnapshot;
  lastPkQuizScore?: { score: number; total: number; date: string };
  vocabMastery?: Record<string, VocabMastery>;
  bioMemoDone?: Record<string, boolean>;
  chemAtlasDone?: Record<string, boolean>;
  grammarStageDone?: Record<string, boolean>;
  eliteQuestionDone?: Record<string, { correct: boolean; date: string }>;
}

export interface AppRootState {
  version: string;
  theme: ThemeMode;
  activeProfile: ProfileSlot;
  profiles: Record<ProfileSlot, StudyProfile>;
  albums: AlbumPhotoMeta[];
}

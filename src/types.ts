export type UserRole = "admin" | "student" | "guest";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  photoURL?: string;
  coins: number;
  streak: number;
  badges: string[];
  lastActiveDate?: string;
}

export interface Question {
  id: string;
  testId?: string;
  titleEn: string;
  titleHi: string;
  optionsEn: string[];
  optionsHi: string[];
  correctAnswer: number; // 0-based index for single choice, or default
  explanationEn: string;
  explanationHi: string;
  marks: number;
  negativeMarks: number;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  subject: string;
  category: string;

  // EXAM ENGINE EXTENSIONS
  type?: "single" | "multiple" | "numerical" | "boolean" | "paragraph" | "image" | "casestudy" | "dragdrop" | "matching";
  correctAnswers?: number[]; // for multiple correct
  correctNumericalAnswer?: string; // for numerical
  correctBooleanAnswer?: boolean; // for True/False
  paragraphTextEn?: string; // for paragraph/case study
  paragraphTextHi?: string;
  imageUrl?: string; // for image based
  matchingPairsEn?: { left: string; right: string }[]; // for match following
  matchingPairsHi?: { left: string; right: string }[];
  sectionId?: string; // links question to section
}

export interface ExamSection {
  id: string;
  name: string;
  questionsCount: number;
  totalMarks: number;
  negativeMarks: number;
  durationMinutes: number;
  enableSectionTimer: boolean;
  order: number;
  lockPrevious: boolean;
  allowBackNavigation: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
}

export interface MockTest {
  id: string;
  title: string;
  description: string;
  category: string;
  subject: string;
  questionsCount: number;
  durationMinutes: number;
  totalMarks: number;
  isFree: boolean;
  isLive: boolean;
  isUpcoming?: boolean;
  startDate?: string;
  difficulty: "Easy" | "Medium" | "Hard";
  questions: Question[];

  // BASIC SETTINGS
  testCode?: string;
  language?: string; // "English" | "Hindi" | "Bilingual"
  instructions?: string;
  isDraft?: boolean;
  isActive?: boolean;

  // TIME SETTINGS
  enableTimer?: boolean;
  autoSubmitOnTimerEnd?: boolean;
  pauseTimer?: boolean;
  resumeTimer?: boolean;
  startTime?: string;
  endTime?: string;
  scheduleTest?: boolean;
  timeZone?: string;

  // SECTION SETTINGS
  sections?: ExamSection[];

  // MARKING SETTINGS
  marksPerQuestion?: number;
  negativeMarks?: number;
  partialMarking?: boolean;
  bonusMarks?: number;
  skipAllowed?: boolean;

  // NAVIGATION SETTINGS
  navEnableNext?: boolean;
  navEnablePrevious?: boolean;
  navEnableJump?: boolean;
  navEnableMarkForReview?: boolean;
  navEnableSaveNext?: boolean;
  navEnableClearResponse?: boolean;
  navEnableReviewScreen?: boolean;

  // RESULT SETTINGS
  instantResult?: boolean;
  resultAfterExamEnds?: boolean;
  showScore?: boolean;
  showRank?: boolean;
  showPercentile?: boolean;
  showAccuracy?: boolean;
  showTimeTaken?: boolean;
  showCorrectAnswers?: boolean;
  showExplanation?: boolean;
  downloadScorecard?: boolean;

  // SECURITY SETTINGS
  fullScreenMode?: boolean;
  disableCopy?: boolean;
  disableRightClick?: boolean;
  disableScreenshotWarning?: boolean;
  tabSwitchDetection?: boolean;
  autoSubmitOnMultipleTabSwitch?: boolean;
  webcamMonitoring?: boolean;

  // ADVANCED SETTINGS
  randomQuestions?: boolean;
  randomOptions?: boolean;
  attemptLimit?: number;
  passingMarks?: number;
  passingPercentage?: number;
  certificateAfterPassing?: boolean;
  testVisibility?: "public" | "private" | "invite_only";
  passwordProtected?: boolean;
  password?: string;
}

export interface TestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  studentId: string;
  studentName: string;
  score: number;
  totalMarks: number;
  correctAnswers: number;
  wrongAnswers: number;
  skippedQuestions: number;
  totalQuestions: number;
  timeSpentSeconds: number;
  accuracy: number; // percentage
  percentile: number;
  rank: number;
  submittedAt: string;
  answers: { [questionId: string]: number }; // questionId -> selectedOptionIdx (-1 for skipped)
  isCompleted: boolean;
}

export interface PDFDocument {
  id: string;
  title: string;
  description: string;
  category: string;
  downloadUrl: string;
  isPremium: boolean;
  fileSize: string;
  uploadedAt: string;
  downloadsCount: number;
}

export interface Ebook {
  id: string;
  title: string;
  author: string;
  description: string;
  category: string;
  coverImage: string;
  content: string[]; // array of text pages
  isPremium: boolean;
  uploadedAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  summary: string;
  content: string; // HTML or clean markdown content
  category: string;
  featuredImage: string;
  readingTimeMinutes: number;
  author: string;
  authorRole: string;
  publishedAt: string;
  faqs: { question: string; answer: string }[];
  comments: { name: string; content: string; date: string }[];
}

export interface CurrentAffair {
  id: string;
  title: string;
  content: string;
  date: string; // YYYY-MM-DD
  category: "National" | "International" | "Economy" | "Sports" | "Science";
  quizQuestions?: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }[];
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  type: "announcement" | "alert" | "badge";
}

export interface LeaderboardUser {
  uid: string;
  name: string;
  score: number;
  coins: number;
  rank: number;
}

export interface PatternSection {
  id: string;
  name: string;
  code: string;
  questionsCount: number;
  marksPerQuestion: number;
  negativeMarksPerQuestion: number;
  durationMinutes: number;
  isOptional: boolean;
  isMandatory: boolean;
  enableSectionTimer: boolean;
  lockPrevious: boolean;
  allowBackNavigation: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  allowedQuestionTypes: string[];
}

export interface ExamPattern {
  id: string;
  name: string;
  shortName: string;
  logo: string;
  category: string;
  description: string;
  instructions: string;
  languages: string[];
  isFree: boolean;
  isActive: boolean;
  isTemplate?: boolean;

  // SECTION BUILDER
  sections: PatternSection[];

  // MARKING RULES
  marksPerQuestion: number;
  negativeMarks: number;
  partialMarking: boolean;
  bonusMarks: number;
  graceMarks: number;

  // TIMER RULES
  overallTimer: boolean;
  durationMinutes: number;
  sectionalTimer: boolean;
  countdown: boolean;
  autoSubmit: boolean;
  pauseEnable: boolean;
  resumeEnable: boolean;

  // RESULT SETTINGS
  showRank: boolean;
  showPercentile: boolean;
  showAccuracy: boolean;
  showTimeTaken: boolean;
  showSpeedAnalysis: boolean;
  showSectionAnalysis: boolean;
  showQuestionAnalysis: boolean;
  showDifficultyAnalysis: boolean;

  // SECURITY SETTINGS
  fullScreenMode: boolean;
  disableCopy: boolean;
  disableRightClick: boolean;
  tabSwitchDetection: boolean;
  autoSubmitOnMultipleTabSwitch: boolean;
  webcamMonitoring: boolean;
  passwordProtected: boolean;
  password?: string;
}

// DATA INTERPRETATION DEVELOPMENTS
export interface DISetQuestion {
  id: string;
  titleEn: string;
  titleHi: string;
  optionsEn: string[];
  optionsHi: string[];
  correctAnswer: number; // 0 to 3
  explanationEn: string;
  explanationHi: string;
  marks: number;
  negativeMarks: number;
  difficulty: "Easy" | "Medium" | "Hard";
}

export interface DIChartConfig {
  title: string;
  xAxisName: string;
  yAxisName: string;
  legends: string[];
  colors: string[];
  labels: string[]; // X-axis categories
  datasets: {
    label: string;
    data: (number | null)[];
  }[];
  units: string;
  grid: boolean;
  scale: "linear" | "logarithmic";
  percentage: boolean;
  decimalValues: boolean;
}

export interface DITableCell {
  value: string;
  rowSpan?: number;
  colSpan?: number;
  isMerged?: boolean; // True if covered by another cell's colSpan/rowSpan
}

export interface DITableConfig {
  headers: string[];
  rows: DITableCell[][];
}

export type DIType =
  | "table"
  | "bar"
  | "double-bar"
  | "triple-bar"
  | "stacked-bar"
  | "line"
  | "double-line"
  | "pie"
  | "multi-pie"
  | "mixed"
  | "area"
  | "radar"
  | "funnel"
  | "caselet"
  | "missing"
  | "data-sufficiency"
  | "arithmetic";

export interface DISet {
  id: string;
  title: string;
  type: DIType;
  passageEn: string;
  passageHi: string;
  imageUrl?: string;
  imageType?: "chart" | "graph" | "table" | "diagram" | "map" | "infographic" | "none";
  chartConfig?: DIChartConfig;
  tableConfig?: DITableConfig;
  questions: DISetQuestion[];
  category?: string;
  subject?: string;
  createdAt?: string;
  updatedAt?: string;
}


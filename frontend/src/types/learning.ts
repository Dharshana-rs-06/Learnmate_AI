export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";

export type AppView =
  | "landing"
  | "login"
  | "admin-login"
  | "onboarding"
  | "welcome-assessment"
  | "placement-quiz"
  | "dashboard"
  | "study-plan"
  | "tutor"
  | "practice-quiz"
  | "progress"
  | "settings"
  | "admin";

export interface StudentProfile {
  id: string;
  name: string;
  email?: string;
  topic: string;
  goal: string;
  dailyMinutes: number;
  level: SkillLevel;
  role?: "student" | "admin";
  createdAt: string;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  difficulty?: SkillLevel;
  explanation: string;
  conceptTag: string;
}

export interface GeneratedQuiz {
  quizTitle: string;
  topic: string;
  difficulty?: SkillLevel;
  quizType?: "placement" | "practice";
  questions: QuizQuestion[];
}

export interface PlacementResult {
  id?: string;
  quizTitle: string;
  topic: string;
  score: number;
  total: number;
  percentage: number;
  assignedLevel: SkillLevel;
  summary: string;
  weakAreas: string[];
  strongAreas: string[];
  completedAt: string;
  questions?: QuizQuestion[];
  selectedAnswers?: number[];
  reviewBreakdown?: any[];
}

export interface StudyModule {
  id?: string;
  day: number;
  title: string;
  description: string;
  estimatedMinutes: number;
  difficulty: SkillLevel;
  keyConcepts: string[];
  practiceGoal: string;
  completed: boolean;
  completedAt?: string;
  hasStarted?: boolean;
  startedAt?: string;
}

export interface StudyPlan {
  id?: string;
  planTitle: string;
  topic?: string;
  summary: string;
  totalDays: number;
  modules: StudyModule[];
  generatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  moduleTitle?: string;
}

export interface QuizAttempt {
  id: string;
  quizTitle: string;
  quizType?: "placement" | "practice";
  topic: string;
  difficulty: SkillLevel;
  score: number;
  total: number;
  percentage: number;
  completedAt: string;
  weakAreas: string[];
  strongAreas: string[];
  questions: QuizQuestion[];
  selectedAnswers: number[];
  moduleDay?: number;
}

export interface TopicItem {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  totalLessons?: number;
  totalDays?: number;
}

export interface ActivityEntry {
  id: string;
  dateISO: string; // YYYY-MM-DD
  timestamp: string;
  type: "placement" | "module" | "quiz" | "tutor";
  title: string;
  detail: string;
  minutes: number;
  scorePercentage?: number;
}

export interface OnboardingDraft {
  name: string;
  email: string;
  topic: string;
  goal: string;
  dailyMinutes: number;
}

export interface LearningAppState {
  profile: StudentProfile | null;
  placementResult: PlacementResult | null;
  studyPlan: StudyPlan | null;
  chatMessages: ChatMessage[];
  suggestedQuestions: string[];
  quizAttempts: QuizAttempt[];
  activityLog: ActivityEntry[];
  activeTutorModuleTitle: string | null;
}

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  title: string;
  description?: string;
}

import type {
  ChatMessage,
  GeneratedQuiz,
  QuizQuestion,
  SkillLevel,
  StudyPlan,
  PlacementResult,
  QuizAttempt,
} from "../types/learning";

export const API_BASE_URL = "http://localhost:8000";

export function getAuthToken(): string | null {
  return localStorage.getItem("learnmate_token");
}

export function setAuthToken(token: string): void {
  localStorage.setItem("learnmate_token", token);
}

export function clearAuthToken(): void {
  localStorage.removeItem("learnmate_token");
}

export function authHeaders(): Record<string, string> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Robust fetch wrapper that:
 * 1. Automatically intercepts network connection drops / offline errors.
 * 2. Formats FastAPI Pydantic validation errors (422) into human-readable strings.
 * 3. Extracts backend JSON error messages (detail or message).
 * 4. Ensures consistent Error instances thrown with helpful diagnostics.
 */
export async function safeFetch<T = any>(
  endpointOrUrl: string,
  options: RequestInit = {},
  fallbackError = "Request failed"
): Promise<T> {
  const url = endpointOrUrl.startsWith("http")
    ? endpointOrUrl
    : `${API_BASE_URL}${endpointOrUrl.startsWith("/") ? "" : "/"}${endpointOrUrl}`;

  let res: Response;
  try {
    res = await fetch(url, options);
  } catch (networkErr: any) {
    console.error(`[API Network Error] ${options.method || "GET"} ${url}:`, networkErr);
    throw new Error(
      `Cannot connect to backend server at ${API_BASE_URL}. Please verify the backend is running.`
    );
  }

  if (!res.ok) {
    let errorDetail = fallbackError;
    try {
      const errorJson = await res.json();
      if (typeof errorJson.detail === "string") {
        errorDetail = errorJson.detail;
      } else if (Array.isArray(errorJson.detail)) {
        // Validation error from FastAPI Pydantic
        errorDetail = errorJson.detail
          .map((d: any) => `${d.loc ? d.loc.slice(1).join(".") : "field"}: ${d.msg}`)
          .join(", ");
      } else if (errorJson.message) {
        errorDetail = errorJson.message;
      }
    } catch {
      errorDetail = `${fallbackError} (HTTP ${res.status})`;
    }
    throw new Error(errorDetail);
  }

  if (res.status === 204) {
    return {} as T;
  }

  try {
    return (await res.json()) as T;
  } catch {
    return {} as T;
  }
}

// ==========================================
// 1. AUTHENTICATION (STUDENT & ADMIN)
// ==========================================
export async function loginUser(
  email: string,
  password: string
): Promise<{ token: string; student: any }> {
  const data = await safeFetch<{ access_token: string; student: any }>(
    "/api/auth/login",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    },
    "Invalid email or password"
  );
  setAuthToken(data.access_token);
  return { token: data.access_token, student: data.student };
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ token: string; student: any }> {
  const data = await safeFetch<{ access_token: string; student: any }>(
    "/api/auth/admin/login",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    },
    "Invalid administrator credentials"
  );
  setAuthToken(data.access_token);
  return { token: data.access_token, student: data.student };
}

export async function loginStudent(
  email: string,
  password: string
): Promise<{ token: string; student: any }> {
  const data = await safeFetch<{ access_token: string; student: any }>(
    "/api/auth/student/login",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    },
    "Invalid student credentials"
  );
  setAuthToken(data.access_token);
  return { token: data.access_token, student: data.student };
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password?: string;
  topic?: string;
  goal?: string;
  dailyMinutes?: number;
  level?: string;
  role?: string;
}): Promise<{ token: string; student: any }> {
  const data = await safeFetch<{ access_token: string; student: any }>(
    "/api/auth/register",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        password: payload.password || "password123",
        topic: payload.topic || "Computer Science",
        goal: payload.goal || "Practical application and technical confidence",
        dailyMinutes: payload.dailyMinutes || 30,
        level: payload.level || "Beginner",
        role: payload.role || "student",
      }),
    },
    "Registration failed"
  );
  setAuthToken(data.access_token);
  return { token: data.access_token, student: data.student };
}

export async function fetchCurrentProfile(): Promise<any> {
  return safeFetch("/api/students/me", { headers: authHeaders() }, "Failed to fetch student profile");
}

export async function updateCurrentProfile(updates: any): Promise<any> {
  return safeFetch(
    "/api/students/me",
    {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(updates),
    },
    "Failed to update profile"
  );
}

// ==========================================
// 2. PLACEMENT ASSESSMENT (REAL BACKEND WITH DEFAULT FALLBACK)
// ==========================================
export async function generatePlacementQuiz(params: {
  studentName: string;
  topic: string;
  goal: string;
  dailyMinutes: number;
}): Promise<GeneratedQuiz> {
  const cleanTopic = params.topic || "Computer Science";

  // 1. Generate live questions directly via AI endpoint
  try {
    const liveData = await safeFetch<GeneratedQuiz>(
      "/api/ai/placement/generate",
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          topic: cleanTopic,
          difficulty: "Intermediate",
        }),
      },
      "Failed to generate live placement quiz from AI"
    );
    if (liveData && liveData.questions && liveData.questions.length > 0) {
      return liveData;
    }
  } catch (err) {
    console.warn("Live placement quiz AI generation notice, trying alternative endpoint:", err);
  }

  // 2. Query placement questions endpoint
  try {
    const questions = await safeFetch<QuizQuestion[]>(
      `/api/placement/questions?topic=${encodeURIComponent(cleanTopic)}`,
      { headers: authHeaders() },
      "Failed to fetch placement questions"
    );
    if (questions && Array.isArray(questions) && questions.length > 0) {
      return {
        quizTitle: `${cleanTopic} Diagnostic Placement Assessment`,
        topic: cleanTopic,
        difficulty: "Intermediate",
        quizType: "placement",
        questions,
      };
    }
    throw new Error("AI did not return any placement questions.");
  } catch (err: any) {
    const errorMsg = err?.message || "AI Placement Assessment is currently unavailable. Please verify your AI API key.";
    throw new Error(errorMsg);
  }
}

export async function submitPlacementQuizToBackend(
  topicOrPayload:
    | string
    | {
        topic: string;
        answers?: Array<{ questionId: string; selectedIndex: number }>;
        selectedAnswers?: number[];
        questions?: QuizQuestion[];
        assignedLevel?: SkillLevel;
        summary?: string;
        score?: number;
        total?: number;
        percentage?: number;
      },
  answers?: Array<{ questionId: string; selectedIndex: number }>
): Promise<PlacementResult> {
  let bodyPayload: any;
  if (typeof topicOrPayload === "string") {
    bodyPayload = { topic: topicOrPayload, answers: answers || [] };
  } else {
    bodyPayload = topicOrPayload;
  }

  return safeFetch<PlacementResult>(
    "/api/placement/submit",
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(bodyPayload),
    },
    "Failed to submit placement assessment to backend"
  );
}

export async function saveQuizAttemptToBackend(attempt: QuizAttempt): Promise<QuizAttempt> {
  return safeFetch<QuizAttempt>(
    "/api/quizzes/attempts",
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        quizTitle: attempt.quizTitle,
        quizType: attempt.quizType || "practice",
        topic: attempt.topic,
        difficulty: attempt.difficulty,
        moduleDay: attempt.moduleDay,
        questions: attempt.questions,
        selectedAnswers: attempt.selectedAnswers,
        score: attempt.score,
        total: attempt.total,
        percentage: attempt.percentage,
        strongAreas: attempt.strongAreas,
        weakAreas: attempt.weakAreas,
      }),
    },
    "Failed to save quiz attempt to backend"
  );
}

export async function fetchLatestPlacementResult(): Promise<PlacementResult | null> {
  try {
    return await safeFetch<PlacementResult>("/api/placement/result", {
      headers: authHeaders(),
    });
  } catch {
    return null;
  }
}

// ==========================================
// 3. STUDY PLANS (REAL BACKEND)
// ==========================================
export async function generateStudyPlan(params: {
  studentName: string;
  topic: string;
  goal: string;
  dailyMinutes: number;
  level: SkillLevel;
  placementScore: number;
  weakAreas: string[];
  totalDays?: number;
}): Promise<Omit<StudyPlan, "generatedAt" | "modules"> & { modules: Array<Omit<StudyPlan["modules"][number], "completed">> }> {
  return safeFetch(
    "/api/ai/study-plan/generate",
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        studentName: params.studentName,
        topic: params.topic,
        goal: params.goal,
        dailyMinutes: params.dailyMinutes,
        level: params.level,
        placementScore: params.placementScore,
        weakAreas: params.weakAreas,
        totalDays: params.totalDays,
      }),
    },
    "Failed to generate study plan from backend"
  );
}

export async function saveStudyPlanToBackend(plan: {
  planTitle: string;
  summary: string;
  totalDays: number;
  topic: string;
  modules: any[];
}): Promise<StudyPlan> {
  return safeFetch<StudyPlan>(
    "/api/study-plans",
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(plan),
    },
    "Failed to save study plan to backend"
  );
}

export async function fetchStudyPlansFromBackend(): Promise<StudyPlan[]> {
  try {
    return await safeFetch<StudyPlan[]>("/api/study-plans", {
      headers: authHeaders(),
    });
  } catch {
    return [];
  }
}

export async function updateTaskStatusInBackend(taskId: string, completed: boolean): Promise<any> {
  return safeFetch(
    `/api/study-plans/tasks/${taskId}`,
    {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({ completed }),
    },
    "Failed to update task status"
  );
}

// ==========================================
// 4. AI TUTOR CHAT (REAL BACKEND)
// ==========================================
export async function sendTutorMessage(params: {
  studentName: string;
  topic: string;
  goal: string;
  level: SkillLevel;
  moduleTitle?: string | null;
  history: Array<{ role: ChatMessage["role"]; content: string }>;
  message: string;
}): Promise<{ reply: string; suggestedQuestions: string[] }> {
  return safeFetch<{ reply: string; suggestedQuestions: string[] }>(
    "/api/ai/tutor/chat",
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        studentName: params.studentName,
        topic: params.topic,
        goal: params.goal,
        level: params.level,
        moduleTitle: params.moduleTitle,
        history: params.history,
        message: params.message,
      }),
    },
    "Failed to communicate with AI Tutor API"
  );
}

export const askAITutor = sendTutorMessage;

// ==========================================
// 5. PRACTICE QUIZZES & RESULTS (DEFAULT QUESTIONS AS REQUESTED)
// ==========================================
export async function generatePracticeQuiz(params: {
  topic: string;
  level: SkillLevel;
  focusModule?: string;
  questionCount?: number;
}): Promise<GeneratedQuiz> {
  const cleanTopic = params.topic || "Computer Science";
  const cleanLevel = params.level || "Intermediate";
  const cleanFocus = params.focusModule || cleanTopic;
  const count = params.questionCount || 5;

  try {
    const liveData = await safeFetch<GeneratedQuiz>(
      "/api/ai/quiz/generate",
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          topic: cleanTopic,
          level: cleanLevel,
          focusModule: cleanFocus,
          questionCount: count,
        }),
      },
      "Failed to generate live practice quiz from AI"
    );
    if (liveData && liveData.questions && liveData.questions.length > 0) {
      return liveData;
    }
    throw new Error("AI did not return any quiz questions.");
  } catch (err: any) {
    const msg = err?.message || "AI Quiz Generation is currently unavailable. Please verify your GEMINI_API_KEY or GROQ_API_KEY.";
    throw new Error(msg);
  }
}

export async function fetchAvailableQuizzes(): Promise<any[]> {
  try {
    return await safeFetch<any[]>("/api/quizzes", {
      headers: authHeaders(),
    });
  } catch {
    return [];
  }
}

export async function submitQuizAnswersToBackend(
  quizId: string,
  answers: Array<{ questionId?: string; selectedIndex: number }>
): Promise<QuizAttempt> {
  return safeFetch<QuizAttempt>(
    `/api/quizzes/${quizId}/submit`,
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ answers }),
    },
    "Failed to submit quiz answers"
  );
}

export async function fetchQuizResultsFromBackend(): Promise<QuizAttempt[]> {
  try {
    return await safeFetch<QuizAttempt[]>("/api/results", {
      headers: authHeaders(),
    });
  } catch {
    return [];
  }
}

// ==========================================
// 6. TOPICS & LESSONS (REAL BACKEND)
// ==========================================
export async function fetchTopics(): Promise<any[]> {
  try {
    return await safeFetch<any[]>("/api/topics");
  } catch {
    return [];
  }
}

export async function fetchLessonById(lessonId: string): Promise<any> {
  return safeFetch(`/api/lessons/${lessonId}`, {}, "Failed to fetch lesson content");
}

// ==========================================
// 7. PROGRESS TRACKING (REAL BACKEND)
// ==========================================
export async function fetchProgressFromBackend(): Promise<any> {
  try {
    return await safeFetch("/api/progress", {
      headers: authHeaders(),
    });
  } catch {
    return null;
  }
}

// ==========================================
// 8. ADMIN MANAGEMENT APIs (REAL BACKEND)
// ==========================================
export async function fetchAdminOverview(): Promise<{
  totalStudents: number;
  totalTopics: number;
  totalLessons: number;
  totalQuizzes: number;
  totalAttempts: number;
  averageScore: number;
}> {
  return safeFetch("/api/admin/overview", {
    headers: authHeaders(),
  }, "Failed to fetch administrative overview");
}

export interface AdminAnalyticsData {
  weeklyTrends: Array<{
    day: string;
    date: string;
    minutes: number;
    quizzes: number;
  }>;
  topicPerformance: Array<{
    topic: string;
    score: number;
    target: number;
    attempts: number;
    lessons: number;
    category?: string;
  }>;
  velocity: {
    totalStudyMinutes: number;
    totalQuizAttempts: number;
    totalCompletedModules: number;
    avgStreak: number;
    avgDailyCommitment: number;
  };
}

export async function fetchAdminAnalytics(): Promise<AdminAnalyticsData> {
  return safeFetch("/api/admin/analytics", {
    headers: authHeaders(),
  }, "Failed to fetch administrative analytics");
}

export async function fetchAdminStudents(): Promise<any[]> {
  return safeFetch("/api/admin/students", {
    headers: authHeaders(),
  }, "Failed to fetch students list");
}

export async function deleteAdminStudent(id: string): Promise<void> {
  await safeFetch(
    `/api/admin/students/${id}`,
    {
      method: "DELETE",
      headers: authHeaders(),
    },
    "Failed to delete student"
  );
}

export async function createAdminTopic(data: any): Promise<any> {
  return safeFetch(
    "/api/admin/topics",
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(data),
    },
    "Failed to create topic"
  );
}

export async function updateAdminTopic(id: string, data: any): Promise<any> {
  return safeFetch(
    `/api/admin/topics/${id}`,
    {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(data),
    },
    "Failed to update topic"
  );
}

export async function deleteAdminTopic(id: string): Promise<void> {
  await safeFetch(
    `/api/admin/topics/${id}`,
    {
      method: "DELETE",
      headers: authHeaders(),
    },
    "Failed to delete topic"
  );
}

export async function createAdminLesson(data: any): Promise<any> {
  return safeFetch(
    "/api/admin/lessons",
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(data),
    },
    "Failed to create lesson"
  );
}

export async function deleteAdminLesson(id: string): Promise<void> {
  await safeFetch(
    `/api/admin/lessons/${id}`,
    {
      method: "DELETE",
      headers: authHeaders(),
    },
    "Failed to delete lesson"
  );
}

export async function fetchAdminLessons(topicId?: string): Promise<any[]> {
  const url = topicId
    ? `/api/admin/lessons?topic_id=${encodeURIComponent(topicId)}`
    : `/api/admin/lessons`;
  try {
    return await safeFetch<any[]>(url, {
      headers: authHeaders(),
    });
  } catch {
    return [];
  }
}

export async function updateAdminLesson(lessonId: string, data: any): Promise<any> {
  return safeFetch(
    `/api/admin/lessons/${lessonId}`,
    {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(data),
    },
    "Failed to update lesson"
  );
}

export async function fetchAdminStudyPlans(): Promise<any[]> {
  try {
    return await safeFetch<any[]>("/api/admin/study-plans", {
      headers: authHeaders(),
    });
  } catch {
    return [];
  }
}

export async function updateAdminStudyPlan(planId: string, data: any): Promise<any> {
  return safeFetch(
    `/api/admin/study-plans/${planId}`,
    {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(data),
    },
    "Failed to update study plan"
  );
}

export async function deleteAdminStudyPlan(planId: string): Promise<void> {
  await safeFetch(
    `/api/admin/study-plans/${planId}`,
    {
      method: "DELETE",
      headers: authHeaders(),
    },
    "Failed to delete study plan"
  );
}

// ==========================================
// 8. ADMIN ASSESSMENTS & INTERVIEW REVIEWS
// ==========================================

export interface AdminAssessmentItem {
  id: string;
  type: "placement" | "practice";
  studentId: string;
  studentName: string;
  studentEmail: string;
  title: string;
  topic: string;
  difficulty: string;
  score: number;
  total: number;
  percentage: number;
  assignedLevel?: string;
  completedAt: string;
  questionsCount: number;
}

export interface AssessmentReviewBreakdownItem {
  question_id: string;
  question: string;
  options: string[];
  student_answer_index: number;
  student_answer_text: string;
  correct_answer_index: number;
  correct_answer_text: string;
  is_correct: boolean;
  explanation: string;
  concept_tag: string;
}

export interface AdminAssessmentDetail {
  id: string;
  type: "placement" | "practice";
  studentId: string;
  studentName: string;
  studentEmail: string;
  title: string;
  topic: string;
  difficulty: string;
  score: number;
  total: number;
  percentage: number;
  assignedLevel?: string;
  summary?: string;
  weakAreas: string[];
  strongAreas: string[];
  completedAt: string;
  reviewBreakdown: AssessmentReviewBreakdownItem[];
}

export async function fetchAdminAssessments(): Promise<AdminAssessmentItem[]> {
  try {
    return await safeFetch<AdminAssessmentItem[]>("/api/admin/assessments", {
      headers: authHeaders(),
    });
  } catch {
    return [];
  }
}

export async function fetchAdminAssessmentDetail(
  type: string,
  id: string
): Promise<AdminAssessmentDetail> {
  return safeFetch<AdminAssessmentDetail>(
    `/api/admin/assessments/${encodeURIComponent(type)}/${encodeURIComponent(id)}`,
    {
      headers: authHeaders(),
    },
    "Failed to fetch assessment review breakdown"
  );
}

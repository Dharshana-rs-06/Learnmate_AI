import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { LoginView } from "./components/auth/LoginView";
import { AdminLoginView } from "./components/auth/AdminLoginView";
import { OnboardingFlow, WelcomeAssessmentScreen } from "./components/auth/OnboardingFlow";
import { DashboardView } from "./components/dashboard/DashboardView";
import { LandingPage } from "./components/landing/LandingPage";
import { AppShell } from "./components/layout/AppShell";
import { StudyPlanView } from "./components/plan/StudyPlanView";
import { ProgressView } from "./components/progress/ProgressView";
import { PlacementQuizView } from "./components/quiz/PlacementQuizView";
import { PracticeQuizView } from "./components/quiz/PracticeQuizView";
import { SettingsView } from "./components/settings/SettingsView";
import { AITutorView } from "./components/tutor/AITutorView";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { ToastContainer } from "./components/ui/ToastContainer";
import {
  generateStudyPlan,
  clearAuthToken,
  updateTaskStatusInBackend,
  registerUser,
  saveStudyPlanToBackend,
  submitPlacementQuizToBackend,
  saveQuizAttemptToBackend,
  loginUser,
  fetchStudyPlansFromBackend,
  updateCurrentProfile,
} from "./services/api";
import {
  clearAppState,
  computeUpdatedStreak,
  getEmptyAppState,
  getTodayISO,
  loadAppState,
  normalizeLevel,
  saveAppState,
  setCurrentStudentId,
} from "./services/storage";
import type {
  ActivityEntry,
  AppView,
  ChatMessage,
  LearningAppState,
  OnboardingDraft,
  PlacementResult,
  QuizAttempt,
  StudentProfile,
  StudyModule,
  StudyPlan,
  ToastMessage,
} from "./types/learning";

const getViewFromPathname = (): AppView => {
  const path = window.location.pathname.toLowerCase();
  if (path === "/admin/login") return "admin-login";
  if (path === "/admin") return "admin";
  if (path === "/login" || path === "/student/login") return "login";
  if (path === "/dashboard") return "dashboard";
  if (path === "/study-plan") return "study-plan";
  if (path === "/tutor") return "tutor";
  if (path === "/practice-quiz") return "practice-quiz";
  if (path === "/progress") return "progress";
  if (path === "/settings") return "settings";
  if (path === "/onboarding") return "onboarding";
  return "landing";
};

const getInitialView = (): AppView => {
  const pathView = getViewFromPathname();
  const loaded = loadAppState();
  // If student already has an active profile and lands on root "/" or "landing" or "onboarding", go straight to dashboard
  if (
    loaded.profile &&
    (pathView === "landing" || pathView === "onboarding" || pathView === "welcome-assessment")
  ) {
    return "dashboard";
  }
  return pathView;
};

export default function App() {
  const [appState, setAppState] = useState<LearningAppState>(() => loadAppState());
  const [view, setView] = useState<AppView>(() => getInitialView());
  const [onboardingDraft, setOnboardingDraft] = useState<OnboardingDraft>({
    name: "",
    email: "",
    topic: "",
    goal: "",
    dailyMinutes: 30,
  });
  const [regeneratingPlan, setRegeneratingPlan] = useState(false);
  const [quizFocusTopic, setQuizFocusTopic] = useState<string | null>(null);
  const [quizFocusDay, setQuizFocusDay] = useState<number | null>(null);
  const [quizFocusType, setQuizFocusType] = useState<"placement" | "practice">("practice");
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState<string | null>(null);
  const [adminProfile, setAdminProfile] = useState<any>(null);
  const [isExamActive, setIsExamActive] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Navigation with browser URL sync (e.g. /admin/login, /login, /dashboard)
  const navigateTo = useCallback((nextView: AppView) => {
    setIsExamActive(false);
    setView(nextView);
    let path = "/";
    if (nextView === "admin-login") path = "/admin/login";
    else if (nextView === "admin") path = "/admin";
    else if (nextView === "login") path = "/login";
    else if (nextView === "landing") path = "/";
    else path = `/${nextView}`;

    if (window.location.pathname.toLowerCase() !== path) {
      window.history.pushState(null, "", path);
    }
  }, []);

  // Sync on browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setView(getViewFromPathname());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Persist appState whenever it changes
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // If student already has an active session and opens root "/", automatically sync URL to /dashboard
  useEffect(() => {
    if (appState.profile && (window.location.pathname === "/" || window.location.pathname === "")) {
      window.history.replaceState(null, "", "/dashboard");
    }
  }, [appState.profile]);

  const notify = useCallback(
    (type: ToastMessage["type"], title: string, description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleStartLearning = () => {
    if (appState.profile) {
      navigateTo("dashboard");
      return;
    }
    setOnboardingDraft({
      name: "",
      email: "",
      topic: "",
      goal: "",
      dailyMinutes: 30,
    });
    navigateTo("onboarding");
  };

  const handleQuickSignIn = (name: string, email: string) => {
    setOnboardingDraft({
      name,
      email,
      topic: "",
      goal: "",
      dailyMinutes: 30,
    });
    navigateTo("onboarding");
  };

  const handleCompleteOnboarding = (draft: OnboardingDraft) => {
    setOnboardingDraft(draft);
    navigateTo("welcome-assessment");
  };

  const handleCompletePlacementAndPlan = async (result: PlacementResult, plan: StudyPlan) => {
    const today = getTodayISO();
    const rawEmail = onboardingDraft.email?.trim();
    const cleanEmail =
      rawEmail ||
      `${onboardingDraft.name.toLowerCase().replace(/[^a-z0-9]/g, "") || "student"}@learnmate.ai`;

    let studentId = `student-${Date.now()}`;
    try {
      const regRes = await registerUser({
        name: onboardingDraft.name || "Student",
        email: cleanEmail,
        password: "password123",
        topic: onboardingDraft.topic || "Computer Science",
        goal: onboardingDraft.goal || "Build practical applications",
        dailyMinutes: onboardingDraft.dailyMinutes || 30,
        level: result.assignedLevel,
        role: "student",
      });
      studentId = regRes.student.id;

      try {
        await saveStudyPlanToBackend({
          planTitle: plan.planTitle || onboardingDraft.topic,
          summary: `Personalized curriculum calibrated for ${result.assignedLevel} level.`,
          totalDays: plan.totalDays || plan.modules.length,
          topic: onboardingDraft.topic,
          modules: plan.modules,
        });
      } catch (planErr) {
        console.warn("Could not save study plan to backend:", planErr);
      }

      try {
        await submitPlacementQuizToBackend({
          topic: result.topic || onboardingDraft.topic,
          questions: result.questions,
          selectedAnswers: result.selectedAnswers,
          assignedLevel: result.assignedLevel,
          summary: result.summary,
          score: result.score,
          total: result.total,
          percentage: result.percentage,
        });
      } catch (placementErr) {
        console.warn("Could not submit placement audit to backend:", placementErr);
      }
    } catch (regErr: any) {
      console.warn("User registration note:", regErr?.message || regErr);
      try {
        const loginRes = await loginUser(cleanEmail, "password123");
        studentId = loginRes.student.id;
      } catch {}
    }

    const newProfile: StudentProfile = {
      id: studentId,
      name: onboardingDraft.name,
      email: cleanEmail,
      topic: onboardingDraft.topic,
      goal: onboardingDraft.goal,
      dailyMinutes: onboardingDraft.dailyMinutes,
      level: result.assignedLevel,
      createdAt: new Date().toISOString(),
      streakDays: 1,
      lastActiveDate: today,
    };

    const placementActivity: ActivityEntry = {
      id: `act-placement-${Date.now()}`,
      dateISO: today,
      timestamp: new Date().toISOString(),
      type: "placement",
      title: `Placement Assessment · ${result.topic}`,
      detail: `Assigned ${result.assignedLevel} level`,
      minutes: 10,
      scorePercentage: result.percentage,
    };

    setAppState({
      profile: newProfile,
      placementResult: result,
      studyPlan: plan,
      chatMessages: [],
      suggestedQuestions: [],
      quizAttempts: [],
      activityLog: [placementActivity],
      activeTutorModuleTitle: plan.modules[0]?.title ?? null,
    });

    navigateTo("dashboard");
  };

  const handleToggleModuleComplete = async (day: number) => {
    let targetModuleId: string | undefined;
    let nextCompletedState = false;

    setAppState((prev) => {
      if (!prev.studyPlan || !prev.profile) return prev;
      let toggledTitle = "";
      let wasCompleted = false;
      let minutesForModule = prev.profile.dailyMinutes;

      const updatedModules = prev.studyPlan.modules.map((mod) => {
        if (mod.day !== day) return mod;
        targetModuleId = mod.id;
        wasCompleted = mod.completed;
        nextCompletedState = !mod.completed;
        toggledTitle = mod.title;
        minutesForModule = mod.estimatedMinutes || prev.profile!.dailyMinutes;
        return {
          ...mod,
          completed: !mod.completed,
          completedAt: !mod.completed ? new Date().toISOString() : undefined,
        };
      });

      const streakUpdate = !wasCompleted
        ? computeUpdatedStreak(prev.profile.lastActiveDate, prev.profile.streakDays)
        : { streakDays: prev.profile.streakDays, lastActiveDate: prev.profile.lastActiveDate };

      const newActivity: ActivityEntry[] = !wasCompleted
        ? [
            {
              id: `act-mod-${Date.now()}`,
              dateISO: getTodayISO(),
              timestamp: new Date().toISOString(),
              type: "module",
              title: `Day ${day}: ${toggledTitle}`,
              detail: "Completed study module",
              minutes: minutesForModule,
            },
            ...prev.activityLog,
          ]
        : prev.activityLog;

      return {
        ...prev,
        profile: { ...prev.profile, ...streakUpdate },
        studyPlan: { ...prev.studyPlan, modules: updatedModules },
        activityLog: newActivity,
      };
    });

    // Permanently persist struck-out completion to backend MySQL database so it is never lost
    if (targetModuleId) {
      try {
        await updateTaskStatusInBackend(targetModuleId, nextCompletedState);
      } catch (err) {
        console.warn("Could not sync module status to backend:", err);
      }
    } else if (appState.studyPlan) {
      try {
        const updatedMods = appState.studyPlan.modules.map((m) =>
          m.day === day ? { ...m, completed: nextCompletedState } : m
        );
        await saveStudyPlanToBackend({
          planTitle: appState.studyPlan.planTitle,
          summary: appState.studyPlan.summary,
          totalDays: appState.studyPlan.totalDays,
          topic: appState.profile?.topic || "Computer Science",
          modules: updatedMods,
        });
      } catch (saveErr) {
        console.warn("Could not sync updated plan to backend:", saveErr);
      }
    }
  };

  const handleStartModuleTutor = (module: StudyModule) => {
    setAppState((prev) => {
      const updatedModules = prev.studyPlan?.modules.map((m) =>
        m.day === module.day
          ? { ...m, hasStarted: true, startedAt: m.startedAt || new Date().toISOString() }
          : m
      );
      return {
        ...prev,
        studyPlan: prev.studyPlan
          ? { ...prev.studyPlan, modules: updatedModules || prev.studyPlan.modules }
          : null,
        activeTutorModuleTitle: module.title,
      };
    });
    setView("tutor");
  };

  const handleAppendTutorExchange = (
    userMsg: ChatMessage,
    aiMsg: ChatMessage,
    newSuggestions: string[]
  ) => {
    setAppState((prev) => {
      if (!prev.profile) return prev;
      const streakUpdate = computeUpdatedStreak(
        prev.profile.lastActiveDate,
        prev.profile.streakDays
      );

      // Log a 5-min tutor activity entry
      const tutorEntry: ActivityEntry = {
        id: `act-tutor-${Date.now()}`,
        dateISO: getTodayISO(),
        timestamp: new Date().toISOString(),
        type: "tutor",
        title: `AI Tutor Session · ${userMsg.moduleTitle || prev.profile.topic}`,
        detail: userMsg.content.slice(0, 72),
        minutes: 5,
      };

      return {
        ...prev,
        profile: { ...prev.profile, ...streakUpdate },
        chatMessages: [...prev.chatMessages, userMsg, aiMsg],
        suggestedQuestions: newSuggestions,
        activityLog: [tutorEntry, ...prev.activityLog],
      };
    });
  };

  const handleSaveQuizAttempt = async (attempt: QuizAttempt) => {
    try {
      await saveQuizAttemptToBackend(attempt);
    } catch (saveErr) {
      console.warn("Could not save practice quiz attempt to backend:", saveErr);
    }

    const isPlacement = attempt.quizType === "placement";

    setAppState((prev) => {
      if (!prev.profile) return prev;
      const streakUpdate = computeUpdatedStreak(
        prev.profile.lastActiveDate,
        prev.profile.streakDays
      );
      const quizEntry: ActivityEntry = {
        id: `act-quiz-${Date.now()}`,
        dateISO: getTodayISO(),
        timestamp: new Date().toISOString(),
        type: isPlacement ? "placement" : "quiz",
        title: attempt.quizTitle,
        detail: `${attempt.score}/${attempt.total} correct (${attempt.difficulty})`,
        minutes: Math.max(5, attempt.total * 2),
        scorePercentage: attempt.percentage,
      };

      // If it was a placement assessment for a module day, complete that module
      let updatedPlan = prev.studyPlan;
      if (isPlacement && attempt.moduleDay && prev.studyPlan) {
        updatedPlan = {
          ...prev.studyPlan,
          modules: prev.studyPlan.modules.map((m) =>
            m.day === attempt.moduleDay
              ? { ...m, completed: true, completedAt: new Date().toISOString() }
              : m
          ),
        };
      }

      return {
        ...prev,
        profile: { ...prev.profile, ...streakUpdate },
        studyPlan: updatedPlan,
        quizAttempts: [attempt, ...prev.quizAttempts],
        activityLog: [quizEntry, ...prev.activityLog],
      };
    });

    // If placement assessment, persist module completion in backend
    if (isPlacement && attempt.moduleDay && appState.studyPlan) {
      const targetMod = appState.studyPlan.modules.find((m) => m.day === attempt.moduleDay);
      if (targetMod && targetMod.id) {
        try {
          await updateTaskStatusInBackend(targetMod.id, true);
        } catch (err) {
          console.warn("Could not sync placement module completion to backend:", err);
        }
      }
    }
  };

  const handleSwitchTopic = async (newTopic: string, dailyMinutes: number) => {
    if (!appState.profile) return;
    setRegeneratingPlan(true);
    try {
      // 1. Update backend student profile
      await updateCurrentProfile({ topic: newTopic, dailyMinutes }).catch((e) =>
        console.warn("Could not update backend profile:", e)
      );

      // 2. Generate new study plan for newTopic
      const rawPlan = await generateStudyPlan({
        studentName: appState.profile.name,
        topic: newTopic,
        goal: appState.profile.goal,
        dailyMinutes: dailyMinutes,
        level: appState.profile.level,
        placementScore: appState.placementResult?.percentage ?? 75,
        weakAreas: [],
      });

      const nextPlan: StudyPlan = {
        planTitle: rawPlan.planTitle || `${newTopic} Curriculum Track`,
        summary: rawPlan.summary || `Personalized day-by-day track for ${newTopic}.`,
        totalDays: rawPlan.totalDays || rawPlan.modules.length,
        generatedAt: new Date().toISOString(),
        modules: rawPlan.modules.map((m) => ({
          ...m,
          difficulty: normalizeLevel(m.difficulty),
          completed: false,
        })),
      };

      // 3. Save new plan to backend
      try {
        await saveStudyPlanToBackend({
          planTitle: nextPlan.planTitle,
          summary: nextPlan.summary,
          totalDays: nextPlan.totalDays,
          topic: newTopic,
          modules: nextPlan.modules,
        });
      } catch (saveErr) {
        console.warn("Could not save new topic plan to backend:", saveErr);
      }

      // 4. Update local state
      const switchedActivity: ActivityEntry = {
        id: `act-topic-${Date.now()}`,
        dateISO: getTodayISO(),
        timestamp: new Date().toISOString(),
        type: "module",
        title: `Started New Learning Track: ${newTopic}`,
        detail: `Target daily study: ${dailyMinutes} minutes`,
        minutes: 0,
      };

      setAppState((prev) => {
        if (!prev.profile) return prev;
        return {
          ...prev,
          profile: {
            ...prev.profile,
            topic: newTopic,
            dailyMinutes: dailyMinutes,
          },
          studyPlan: nextPlan,
          activeTutorModuleTitle: nextPlan.modules[0]?.title ?? null,
          activityLog: [switchedActivity, ...prev.activityLog],
        };
      });

      notify("success", "New Track Activated! 🚀", `Your personalized curriculum for ${newTopic} is ready.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to generate plan for new topic.";
      notify("error", "Failed to switch topic", msg);
    } finally {
      setRegeneratingPlan(false);
    }
  };

  const handleUpdateProfile = (updates: Partial<StudentProfile>) => {
    setAppState((prev) => {
      if (!prev.profile) return prev;
      return {
        ...prev,
        profile: { ...prev.profile, ...updates },
      };
    });
    notify("success", "Settings saved", "Your learning preferences have been updated.");
  };

  const handleRetakePlacement = () => {
    if (!appState.profile) return;
    setOnboardingDraft({
      name: appState.profile.name,
      email: appState.profile.email || "",
      topic: appState.profile.topic,
      goal: appState.profile.goal,
      dailyMinutes: appState.profile.dailyMinutes,
    });
    navigateTo("placement-quiz");
  };

  const handleResetAll = () => {
    clearAppState();
    setAppState(getEmptyAppState());
    navigateTo("landing");
    notify("info", "Workspace reset", "All local learning progress has been cleared.");
  };

  const renderContent = () => {
    if (view === "landing") {
      return (
        <LandingPage
          hasExistingProfile={Boolean(appState.profile)}
          existingStudentName={appState.profile?.name}
          onStartLearning={handleStartLearning}
          onLogin={() => navigateTo("login")}
          onResumeDashboard={() => navigateTo("dashboard")}
        />
      );
    }

    if (view === "admin-login") {
      return (
        <AdminLoginView
          onAdminLoginSuccess={(admin) => {
            setAdminProfile(admin);
            navigateTo("admin");
            notify("success", "Welcome Administrator", `Signed in as ${admin.name}`);
          }}
          onGoToStudentLogin={() => navigateTo("login")}
          onBackToLanding={() => navigateTo("landing")}
        />
      );
    }

    if (view === "login") {
      return (
        <LoginView
          existingProfile={appState.profile}
          onResumeExisting={() => navigateTo("dashboard")}
          onQuickSignIn={handleQuickSignIn}
          onAdminLogin={(admin) => {
            setAdminProfile(admin);
            navigateTo("admin");
            notify("success", "Welcome Administrator", `Signed in as ${admin.name}`);
          }}
          onStudentLoginSuccess={async (student) => {
            const today = getTodayISO();
            // Scope storage to this authenticated student
            setCurrentStudentId(student.id);
            const existingState = loadAppState(student.id);

            let loadedPlan: StudyPlan | null = null;
            try {
              const plans = await fetchStudyPlansFromBackend();
              if (plans && plans.length > 0) {
                const topicPlan = plans.find(
                  (p) => p.topic?.toLowerCase() === student.topic?.toLowerCase()
                );
                loadedPlan = topicPlan || plans[0];
              }
            } catch (err) {
              console.warn("Could not fetch remote plans for student:", err);
            }

            // Preserve any struck-out/completed modules previously saved for this student
            if (loadedPlan && existingState.studyPlan) {
              const localMap = new Map(existingState.studyPlan.modules.map((m) => [m.day, m]));
              loadedPlan = {
                ...loadedPlan,
                modules: loadedPlan.modules.map((m) => {
                  const local = localMap.get(m.day);
                  const isCompleted = m.completed || Boolean(local?.completed);
                  return {
                    ...m,
                    completed: isCompleted,
                    completedAt: m.completedAt || local?.completedAt,
                    hasStarted: m.hasStarted || local?.hasStarted,
                  };
                }),
              };
            }

            // Auto-generate topic plan if student has no plan yet
            if (!loadedPlan) {
              if (
                existingState.studyPlan &&
                existingState.studyPlan.planTitle
                  .toLowerCase()
                  .includes((student.topic || "").toLowerCase())
              ) {
                loadedPlan = existingState.studyPlan;
              } else {
                try {
                  const studentTopic = student.topic || "Computer Science";
                  const studentLevel = normalizeLevel(student.level);
                  const gen = await generateStudyPlan({
                    studentName: student.name,
                    topic: studentTopic,
                    goal: student.goal || "Master core concepts and practical application",
                    dailyMinutes: student.dailyMinutes || 30,
                    level: studentLevel,
                    placementScore: 70,
                    weakAreas: [],
                  });
                  const newStudyPlan: StudyPlan = {
                    planTitle: gen.planTitle || `${studentTopic} Study Plan`,
                    summary:
                      gen.summary || `Personalized curriculum calibrated for ${studentTopic}.`,
                    totalDays: gen.totalDays || gen.modules.length,
                    generatedAt: new Date().toISOString(),
                    modules: gen.modules.map((m) => ({
                      ...m,
                      difficulty: normalizeLevel(m.difficulty),
                      completed: false,
                    })),
                  };
                  try {
                    const saved = await saveStudyPlanToBackend({
                      planTitle: newStudyPlan.planTitle,
                      summary: newStudyPlan.summary,
                      totalDays: newStudyPlan.totalDays,
                      topic: studentTopic,
                      modules: newStudyPlan.modules,
                    });
                    loadedPlan = saved;
                  } catch {
                    loadedPlan = newStudyPlan;
                  }
                } catch (genErr) {
                  console.warn("Could not auto-generate plan on login:", genErr);
                }
              }
            }

            const freshProfile: StudentProfile = {
              id: student.id,
              name: student.name,
              email: student.email,
              topic: student.topic || "Computer Science",
              goal: student.goal || "Build practical applications",
              dailyMinutes: student.dailyMinutes || 30,
              level: normalizeLevel(student.level),
              role: student.role || "student",
              createdAt: student.createdAt || new Date().toISOString(),
              streakDays: student.streakDays || 1,
              lastActiveDate: student.lastActiveDate || today,
            };

            // Strictly isolated student state: zero leakage from prior session or other students
            setAppState({
              profile: freshProfile,
              placementResult: existingState.placementResult ?? null,
              studyPlan: loadedPlan,
              chatMessages: existingState.chatMessages ?? [],
              suggestedQuestions: existingState.suggestedQuestions ?? [],
              quizAttempts: existingState.quizAttempts ?? [],
              activityLog: existingState.activityLog ?? [],
              activeTutorModuleTitle: loadedPlan?.modules[0]?.title ?? null,
            });

            navigateTo("dashboard");
            notify("success", "Welcome back", `Signed in as ${student.name}`);
          }}
          onGoToOnboarding={handleStartLearning}
          onBackToLanding={() => navigateTo("landing")}
          onGoToAdminLogin={() => navigateTo("admin-login")}
        />
      );
    }

    if (view === "admin") {
      if (!adminProfile && appState.profile?.role !== "admin") {
        return (
          <AdminLoginView
            onAdminLoginSuccess={(admin) => {
              setAdminProfile(admin);
              navigateTo("admin");
              notify("success", "Welcome Administrator", `Signed in as ${admin.name}`);
            }}
            onGoToStudentLogin={() => navigateTo("login")}
            onBackToLanding={() => navigateTo("landing")}
          />
        );
      }
      return (
        <AdminDashboard
          adminName={adminProfile?.name || appState.profile?.name || "System Administrator"}
          adminEmail={adminProfile?.email || appState.profile?.email || "admin@learnmate.ai"}
          onLogout={() => {
            clearAuthToken();
            setAdminProfile(null);
            navigateTo("landing");
            notify("info", "Logged out", "You have signed out of the Admin Portal.");
          }}
          onNotify={notify}
        />
      );
    }

    if (view === "onboarding") {
      if (appState.profile) {
        navigateTo("dashboard");
        return null;
      }
      return (
        <OnboardingFlow
          initialDraft={onboardingDraft}
          onCompleteOnboarding={handleCompleteOnboarding}
          onCancel={() => navigateTo("landing")}
        />
      );
    }

    if (view === "welcome-assessment") {
      if (appState.profile) {
        navigateTo("dashboard");
        return null;
      }
      return (
        <WelcomeAssessmentScreen
          draft={onboardingDraft}
          onStartPlacement={() => navigateTo("placement-quiz")}
          onEditDetails={() => navigateTo("onboarding")}
        />
      );
    }

    if (view === "placement-quiz") {
      return (
        <PlacementQuizView
          draft={onboardingDraft}
          onCompletePlacementAndPlan={handleCompletePlacementAndPlan}
          onBack={() =>
            navigateTo(appState.profile ? "settings" : "welcome-assessment")
          }
          onNotify={notify}
        />
      );
    }

    // Authenticated / Onboarded Dashboard Views
    if (!appState.profile) {
      return (
        <LandingPage
          onStartLearning={handleStartLearning}
          onLogin={() => navigateTo("login")}
        />
      );
    }

    return (
      <AppShell
        activeView={view}
        profile={appState.profile}
        hideNavigation={isExamActive}
        onNavigate={(next) => {
          setIsExamActive(false);
          if (next === "practice-quiz") {
            setQuizFocusTopic(null);
            setQuizFocusDay(null);
            setQuizFocusType("practice");
          }
          navigateTo(next);
        }}
        onGoToLanding={() => {
          setIsExamActive(false);
          navigateTo("landing");
        }}
        onLogout={() => {
          setIsExamActive(false);
          clearAuthToken();
          clearAppState();
          setAppState(getEmptyAppState());
          navigateTo("landing");
          notify("info", "Signed out", "You have signed out of your account.");
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {view === "dashboard" && (
              <DashboardView
                profile={appState.profile}
                studyPlan={appState.studyPlan}
                quizAttempts={appState.quizAttempts}
                activityLog={appState.activityLog}
                onNavigate={setView}
                onStartModuleTutor={handleStartModuleTutor}
                onToggleModuleComplete={handleToggleModuleComplete}
              />
            )}

            {view === "study-plan" && (
              <StudyPlanView
                profile={appState.profile}
                studyPlan={appState.studyPlan}
                quizAttempts={appState.quizAttempts}
                regenerating={regeneratingPlan}
                onToggleComplete={handleToggleModuleComplete}
                onStartModuleTutor={handleStartModuleTutor}
                onQuizModule={(moduleTitle, day, qType) => {
                  setQuizFocusTopic(moduleTitle);
                  setQuizFocusDay(day ?? null);
                  setQuizFocusType(qType ?? "practice");
                  setView("practice-quiz");
                }}
                onSwitchTopic={handleSwitchTopic}
              />
            )}

            {view === "tutor" && (
              <AITutorView
                profile={appState.profile}
                studyPlan={appState.studyPlan}
                activeModuleTitle={appState.activeTutorModuleTitle}
                messages={appState.chatMessages}
                suggestedQuestions={appState.suggestedQuestions}
                pendingPrompt={pendingTutorPrompt}
                onConsumePendingPrompt={() => setPendingTutorPrompt(null)}
                onChangeModuleTitle={(title) =>
                  setAppState((prev) => ({ ...prev, activeTutorModuleTitle: title }))
                }
                onAppendExchange={handleAppendTutorExchange}
                onClearHistory={() =>
                  setAppState((prev) => ({
                    ...prev,
                    chatMessages: [],
                    suggestedQuestions: [],
                  }))
                }
                onOpenQuizForTopic={(moduleTitle) => {
                  setQuizFocusTopic(moduleTitle ?? null);
                  setQuizFocusDay(null);
                  setQuizFocusType("practice");
                  setView("practice-quiz");
                }}
                onNotify={notify}
              />
            )}

            {view === "practice-quiz" && (
              <PracticeQuizView
                profile={appState.profile}
                studyPlan={appState.studyPlan}
                initialFocusTopic={quizFocusTopic}
                initialFocusDay={quizFocusDay}
                initialFocusType={quizFocusType}
                onSaveAttempt={handleSaveQuizAttempt}
                onBackToPlan={() => setView("study-plan")}
                onAskTutor={(prompt) => {
                  setPendingTutorPrompt(prompt);
                  setView("tutor");
                }}
                onExamActiveChange={setIsExamActive}
                onNotify={notify}
              />
            )}

            {view === "progress" && (
              <ProgressView
                profile={appState.profile}
                placementResult={appState.placementResult}
                studyPlan={appState.studyPlan}
                quizAttempts={appState.quizAttempts}
                activityLog={appState.activityLog}
                onNavigate={setView}
                onPracticeTopic={(topic) => {
                  setQuizFocusTopic(topic);
                  setView("practice-quiz");
                }}
                onAskTutorTopic={(prompt) => {
                  setPendingTutorPrompt(prompt);
                  setView("tutor");
                }}
              />
            )}

            {view === "settings" && (
              <SettingsView
                profile={appState.profile}
                onUpdateProfile={handleUpdateProfile}
                onRetakePlacement={handleRetakePlacement}
                onResetAll={handleResetAll}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </AppShell>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      {renderContent()}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </MotionConfig>
  );
}

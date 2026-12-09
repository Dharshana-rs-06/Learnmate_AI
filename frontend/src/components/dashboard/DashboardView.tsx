import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CalendarDays,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Flame,
  TrendingUp,
} from "lucide-react";
import { getLast7DaysActivity } from "../../services/storage";
import type {
  ActivityEntry,
  AppView,
  QuizAttempt,
  StudentProfile,
  StudyModule,
  StudyPlan,
} from "../../types/learning";
import { WeeklyActivityChart } from "../charts/LearningCharts";
import { LevelBadge } from "../ui/LevelBadge";
import { TaskVerificationModal } from "../ui/TaskVerificationModal";

interface DashboardViewProps {
  profile: StudentProfile;
  studyPlan: StudyPlan | null;
  quizAttempts: QuizAttempt[];
  activityLog: ActivityEntry[];
  onNavigate: (view: AppView) => void;
  onStartModuleTutor: (module: StudyModule) => void;
  onToggleModuleComplete: (day: number) => void;
}

export function DashboardView({
  profile,
  studyPlan,
  quizAttempts,
  activityLog,
  onNavigate,
  onStartModuleTutor,
  onToggleModuleComplete,
}: DashboardViewProps) {
  const [verifyingModule, setVerifyingModule] = useState<StudyModule | null>(null);
  const modules = studyPlan?.modules ?? [];
  const completedCount = modules.filter((m) => m.completed).length;
  const totalModules = modules.length;
  const progressPct = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

  const avgQuizScore =
    quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((acc, q) => acc + q.percentage, 0) / quizAttempts.length)
      : null;

  const currentModule = modules.find((m) => !m.completed) ?? modules[0] ?? null;
  const previewModules = modules.slice(0, 4);
  const weeklyData = getLast7DaysActivity(activityLog);

  const handleContinueLearning = () => {
    if (currentModule) {
      onStartModuleTutor(currentModule);
    } else {
      onNavigate("study-plan");
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* Executive Welcome Hero Banner - High Contrast Theme */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-[#0F172A] to-indigo-950 text-white border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        {/* Subtle decorative glowing backdrop */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-60 h-60 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 font-bold text-indigo-200">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                {profile.topic}
              </span>
              <LevelBadge level={profile.level} />
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-800/80 border border-slate-700/80 text-slate-300 font-medium tabular-nums">
                <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                Target: {profile.dailyMinutes} min/day
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              {getGreeting()}, {profile.name}!
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal max-w-xl">
              <span className="font-semibold text-white">Primary Goal:</span> {profile.goal}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleContinueLearning}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 rounded-xl shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 whitespace-nowrap cursor-pointer"
            >
              <span>{currentModule ? `Resume Day ${currentModule.day}` : "Continue Learning"}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 4 Executive KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Curriculum Progress
            </span>
            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3">
            <p className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
              {progressPct}%
            </p>
            <div className="h-2 bg-slate-100 rounded-full mt-3 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-600 to-violet-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-2 font-medium">
              {completedCount} of {totalModules} modules completed
            </p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Completed Modules
            </span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3">
            <p className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
              {completedCount}{" "}
              <span className="text-sm font-semibold text-slate-400">/ {totalModules}</span>
            </p>
            <div className="mt-2.5">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  totalModules - completedCount === 0 && totalModules > 0
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {totalModules - completedCount === 0 && totalModules > 0
                  ? "All modules finished"
                  : `${totalModules - completedCount} days remaining`}
              </span>
            </div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Average Quiz Score
            </span>
            <span className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3">
            <p className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
              {avgQuizScore !== null ? `${avgQuizScore}%` : "—"}
            </p>
            <p className="text-[11px] text-slate-500 mt-2 font-medium tabular-nums">
              {quizAttempts.length > 0
                ? `Across ${quizAttempts.length} practice ${
                    quizAttempts.length === 1 ? "attempt" : "attempts"
                  }`
                : "Take a practice quiz to record"}
            </p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Learning Streak
            </span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Flame className="w-4 h-4 fill-amber-500" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3">
            <p className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
              {profile.streakDays}{" "}
              <span className="text-sm font-semibold text-slate-400">
                {profile.streakDays === 1 ? "day" : "days"}
              </span>
            </p>
            <div className="mt-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-[11px] font-bold">
                <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
                Active daily streak
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid: Today's Tasks + Weekly Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Recommended Tasks */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-soft space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
                <h2 className="text-base font-bold text-slate-900 tracking-tight">Today&apos;s Recommended Tasks</h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Calibrated for your {profile.dailyMinutes}-minute daily study session
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("study-plan")}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
            >
              <span>View Full Plan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {currentModule ? (
            <div className="space-y-3">
              {/* Task 1: Current Day Study Module */}
              <div className="p-4 rounded-xl border-2 border-indigo-200/90 bg-indigo-50/50 flex items-start justify-between gap-4 hover:border-indigo-300 transition-all shadow-xs">
                <button
                  type="button"
                  onClick={() => {
                    if (currentModule.completed) {
                      onToggleModuleComplete(currentModule.day);
                    } else {
                      setVerifyingModule(currentModule);
                    }
                  }}
                  className="flex items-start gap-3.5 text-left min-w-0 cursor-pointer group"
                >
                  {currentModule.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-indigo-600 group-hover:text-indigo-800 shrink-0 mt-0.5 transition-colors" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-600 text-white uppercase tracking-wider">
                        Day {currentModule.day} Focus
                      </span>
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {currentModule.title}
                      </p>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {currentModule.practiceGoal}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onStartModuleTutor(currentModule)}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm hover:shadow-md"
                >
                  Learn with AI
                </button>
              </div>

              {/* Task 2: Practice Quiz */}
              <div className="p-4 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 flex items-center justify-between gap-4 transition-all shadow-xs">
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                    <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">
                      Complete a quick practice quiz
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      Reinforce {currentModule.title} with 5 targeted questions
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("practice-quiz")}
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100/80 hover:bg-slate-200/80 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
                >
                  Start Quiz
                </button>
              </div>

              {/* Task 3: Ask AI Tutor */}
              <div className="p-4 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 flex items-center justify-between gap-4 transition-all shadow-xs">
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">
                      Clarify tricky concepts with AI Tutor
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Ask for step-by-step examples or real-world analogies
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("tutor")}
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100/80 hover:bg-slate-200/80 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
                >
                  Open Tutor
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl border border-dashed border-slate-200 text-center space-y-3 bg-slate-50/50">
              <p className="text-sm font-medium text-slate-600">No study plan generated yet.</p>
              <button
                type="button"
                onClick={() => onNavigate("study-plan")}
                className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 rounded-xl shadow-sm hover:bg-indigo-700 transition-colors"
              >
                Create Study Plan
              </button>
            </div>
          )}
        </div>

        {/* Weekly Learning Activity Mini-Chart */}
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-soft flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Weekly Learning Activity</h2>
              <p className="text-xs text-slate-500 mt-0.5">Study minutes logged over the past 7 days</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("progress")}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
            >
              Analytics →
            </button>
          </div>
          <WeeklyActivityChart data={weeklyData} dailyGoalMinutes={profile.dailyMinutes} height={175} />
        </div>
      </section>

      {/* Bottom Row: Study Plan Preview + Recent Quiz Results */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Study Plan Preview */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-soft space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <CalendarDays className="w-4 h-4" aria-hidden="true" />
              </span>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Study Plan Schedule</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("study-plan")}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
            >
              Full Schedule →
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {previewModules.map((mod) => {
              const isNext = !mod.completed && currentModule?.day === mod.day;
              return (
                <div key={mod.day} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-xs font-bold flex items-center justify-center shrink-0 tabular-nums shadow-2xs ${
                        mod.completed
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : isNext
                          ? "bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-xs"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      D{mod.day}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold truncate ${
                          mod.completed ? "text-slate-400 line-through" : "text-slate-900"
                        }`}
                      >
                        {mod.title}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                        {mod.estimatedMinutes} min · {mod.difficulty}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartModuleTutor(mod)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      mod.completed
                        ? "text-slate-600 bg-slate-50 hover:bg-slate-100"
                        : isNext
                        ? "text-indigo-700 bg-indigo-50 hover:bg-indigo-100"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {mod.completed ? "Review" : "Start"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Quiz Results */}
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-soft space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-bold text-slate-900 tracking-tight">Recent Quiz Results</h2>
            <button
              type="button"
              onClick={() => onNavigate("practice-quiz")}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
            >
              New Quiz +
            </button>
          </div>

          {quizAttempts.length === 0 ? (
            <div className="py-8 text-center space-y-3 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
              <p className="text-xs font-medium text-slate-500">No practice quizzes completed yet.</p>
              <button
                type="button"
                onClick={() => onNavigate("practice-quiz")}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                Take First Practice Quiz
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {quizAttempts.slice(0, 4).map((attempt) => (
                <div key={attempt.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{attempt.quizTitle}</p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {attempt.score}/{attempt.total} correct · {attempt.difficulty}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold tabular-nums shrink-0 ${
                      attempt.percentage >= 80
                        ? "text-emerald-600"
                        : attempt.percentage >= 60
                        ? "text-indigo-600"
                        : "text-amber-600"
                    }`}
                  >
                    {attempt.percentage}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Verification Guard Modal */}
      <TaskVerificationModal
        module={verifyingModule}
        isOpen={Boolean(verifyingModule)}
        quizAttempts={quizAttempts}
        onClose={() => setVerifyingModule(null)}
        onConfirmComplete={(mod) => {
          onToggleModuleComplete(mod.day);
          setVerifyingModule(null);
        }}
        onGoToStudy={(mod) => {
          setVerifyingModule(null);
          onStartModuleTutor(mod);
        }}
        onTakeQuiz={(mod) => {
          setVerifyingModule(null);
          onNavigate("practice-quiz");
        }}
      />
    </div>
  );
}

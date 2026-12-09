import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle,
  Clock,
  Flame,
  Layers,
  TrendingUp,
  Users,
} from "lucide-react";
import type { AdminAnalyticsData } from "../../../services/api";

interface OverviewMetrics {
  totalStudents: number;
  totalTopics: number;
  totalLessons: number;
  totalQuizzes: number;
  totalAttempts: number;
  averageScore: number;
}

interface AnalyticsCalculated {
  tracks: Array<{ name: string; count: number; pct: number }>;
  levels: Array<{ name: string; count: number; pct: number; color: string }>;
  avgStreak: number;
  avgDailyCommitment: number;
  totalCompletedModules: number;
}

interface AdminOverviewTabProps {
  overview: OverviewMetrics;
  dbAnalytics: AdminAnalyticsData | null;
  analyticsData: AnalyticsCalculated;
}

export function AdminOverviewTab({
  overview,
  dbAnalytics,
  analyticsData,
}: AdminOverviewTabProps) {
  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Registered Students</span>
            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{overview.totalStudents}</p>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Active database learners</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Curriculum Topics</span>
            <span className="p-1.5 rounded-lg bg-violet-50 text-violet-600">
              <BookOpen className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{overview.totalTopics}</p>
          <p className="text-[11px] text-slate-500">
            {overview.totalLessons} published lesson modules
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Quizzes &amp; Assessments</span>
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{overview.totalQuizzes}</p>
          <p className="text-[11px] text-slate-500">
            {overview.totalAttempts} completed submissions
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Platform Average Score</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <BarChart3 className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{overview.averageScore}%</p>
          <p className="text-[11px] text-slate-500">Across diagnostic &amp; practice quizzes</p>
        </div>
      </div>

      {/* Analytics Grid: Tracks & Levels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Track Distribution Analytics */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Learning Track Distribution</h2>
              <p className="text-xs text-slate-500">Student enrollment by subject focus</p>
            </div>
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Layers className="w-4 h-4" />
            </span>
          </div>

          <div className="space-y-3.5 pt-1">
            {analyticsData.tracks.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No track enrollments recorded yet.
              </p>
            ) : (
              analyticsData.tracks.map((t) => (
                <div key={t.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{t.name}</span>
                    <span className="text-slate-500 font-medium">
                      {t.count} student{t.count > 1 ? "s" : ""} ({t.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(t.pct, 8)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 2. Skill Level Calibration Analytics */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Skill Level Calibration</h2>
              <p className="text-xs text-slate-500">
                Proficiency assigned via diagnostic placement checks
              </p>
            </div>
            <span className="p-2 rounded-xl bg-violet-50 text-violet-600">
              <Activity className="w-4 h-4" />
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            {analyticsData.levels.map((lvl) => (
              <div
                key={lvl.name}
                className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 text-center space-y-1.5"
              >
                <span className="text-[11px] font-semibold text-slate-600 block">
                  {lvl.name}
                </span>
                <p className="text-xl font-bold text-slate-900">{lvl.count}</p>
                <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden mt-1">
                  <div
                    className={`h-full bg-gradient-to-r ${lvl.color} rounded-full`}
                    style={{ width: `${lvl.pct}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-500 font-medium">
                  {lvl.pct}% of learners
                </span>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100 flex items-center justify-between text-xs">
            <span className="text-indigo-800 font-medium">
              Auto-calibrated via Placement Checks
            </span>
            <span className="font-bold text-indigo-700">100% Calibrated</span>
          </div>
        </div>
      </div>

      {/* Engagement & Infrastructure Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Engagement Metrics */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Daily Study Habits</h2>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2.5">
                <Flame className="w-4 h-4 text-amber-500" />
                <div>
                  <p className="text-xs font-semibold text-slate-800">Average Streak</p>
                  <p className="text-[11px] text-slate-500">Consecutive learning days</p>
                </div>
              </div>
              <span className="text-base font-bold text-slate-900">
                {dbAnalytics?.velocity?.avgStreak ?? analyticsData.avgStreak} days
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-indigo-600" />
                <div>
                  <p className="text-xs font-semibold text-slate-800">Avg. Daily Budget</p>
                  <p className="text-[11px] text-slate-500">Student daily study pace</p>
                </div>
              </div>
              <span className="text-base font-bold text-slate-900">
                {dbAnalytics?.velocity?.avgDailyCommitment ?? analyticsData.avgDailyCommitment} min/day
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <div>
                  <p className="text-xs font-semibold text-slate-800">Verified Study Tasks</p>
                  <p className="text-[11px] text-slate-500">Comprehension passed</p>
                </div>
              </div>
              <span className="text-base font-bold text-slate-900">
                {dbAnalytics?.velocity?.totalCompletedModules ?? analyticsData.totalCompletedModules}
              </span>
            </div>
          </div>
        </div>

        {/* Visual Analytics Graphs */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-xs lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Student Learning Velocity &amp; Quiz Trends
              </h2>
              <p className="text-xs text-slate-500">
                Live database study minutes and assessment submissions
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-600 inline-block" />
                <span>Study Minutes</span>
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                <span>Quiz Attempts</span>
              </span>
            </div>
          </div>

          {/* Graph 1: Weekly 7-Day Bar Chart */}
          <div className="space-y-2">
            <div className="h-44 w-full flex items-end justify-between gap-3 pt-4 px-2">
              {(dbAnalytics?.weeklyTrends || []).length === 0 ? (
                <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                  No learning activity recorded in database yet.
                </div>
              ) : (
                (() => {
                  const trends = dbAnalytics!.weeklyTrends;
                  const maxMin = Math.max(60, ...trends.map((t) => t.minutes));
                  const maxQuiz = Math.max(4, ...trends.map((t) => t.quizzes));
                  return trends.map((item) => {
                    const minHeightPct = Math.max(
                      6,
                      Math.min(100, Math.round((item.minutes / maxMin) * 100))
                    );
                    const quizHeightPct =
                      item.quizzes > 0
                        ? Math.max(
                            10,
                            Math.min(100, Math.round((item.quizzes / maxQuiz) * 100))
                          )
                        : 0;
                    return (
                      <div
                        key={`${item.date}-${item.day}`}
                        className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
                      >
                        <div className="w-full flex items-end justify-center gap-1 h-32">
                          {/* Minutes Bar */}
                          <div
                            className="w-3 sm:w-5 bg-gradient-to-t from-indigo-600 to-indigo-500 rounded-t-md transition-all group-hover:opacity-90 relative"
                            style={{ height: `${item.minutes > 0 ? minHeightPct : 4}%` }}
                            title={`${item.day} (${item.date}): ${item.minutes} study minutes logged in database`}
                          />
                          {/* Quiz Attempts Bar */}
                          <div
                            className="w-2 sm:w-3.5 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-md transition-all group-hover:opacity-90"
                            style={{ height: `${item.quizzes > 0 ? quizHeightPct : 4}%` }}
                            title={`${item.day} (${item.date}): ${item.quizzes} quiz attempts recorded in database`}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500">{item.day}</span>
                      </div>
                    );
                  });
                })()
              )}
            </div>
          </div>

          {/* Graph 2: Topic Mastery vs Benchmark Comparison */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">
                Topic Mastery vs. 80% Benchmark
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Platform Average: {overview.averageScore}%
              </span>
            </div>

            <div className="space-y-2.5">
              {(dbAnalytics?.topicPerformance || []).length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-400">
                  No topic performance records available in database yet.
                </div>
              ) : (
                dbAnalytics!.topicPerformance.map((t) => (
                  <div key={t.topic} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 font-medium">
                        {t.topic}
                        <span className="text-slate-400 font-normal ml-1">
                          ({t.attempts} attempts)
                        </span>
                      </span>
                      <span
                        className={`font-bold ${
                          t.score >= t.target ? "text-emerald-600" : "text-amber-600"
                        }`}
                      >
                        {t.score}%{" "}
                        {t.score >= t.target
                          ? "✓ Mastery Passed"
                          : t.attempts > 0
                          ? "⚠ Below Benchmark"
                          : "(No attempts yet)"}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden relative">
                      {/* Target threshold indicator at 80% */}
                      <div className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-slate-400 z-10" />
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          t.score >= t.target
                            ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                            : "bg-gradient-to-r from-amber-500 to-orange-500"
                        }`}
                        style={{ width: `${Math.max(t.score, t.attempts > 0 ? 5 : 0)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

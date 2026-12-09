import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ShieldCheck,
  Users,
  ClipboardCheck,
} from "lucide-react";

export type AdminTab = "overview" | "students" | "topics" | "study-plans" | "assessments";

interface AdminSidebarProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  studentCount: number;
  topicCount: number;
  planCount: number;
  assessmentCount?: number;
}

export function AdminSidebar({
  activeTab,
  onTabChange,
  studentCount,
  topicCount,
  planCount,
  assessmentCount = 0,
}: AdminSidebarProps) {
  return (
    <aside className="w-full md:w-64 bg-[#0B0F19] text-slate-300 shrink-0 flex flex-col justify-between border-r border-slate-800/80 z-20 select-none">
      <div className="p-5 space-y-6">
        {/* Logo & Portal Badge */}
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-600/30">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <span className="font-extrabold text-white text-base tracking-tight block">
              LearnMate AI
            </span>
            <span className="inline-block px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider bg-rose-950/70 text-rose-300 rounded border border-rose-900/60">
              ADMIN PORTAL
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          <button
            type="button"
            onClick={() => onTabChange("overview")}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "overview"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-white hover:bg-slate-900/90"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <BarChart3
                className={`w-4 h-4 ${
                  activeTab === "overview" ? "text-white" : "text-slate-400"
                }`}
              />
              <span>Platform Analytics</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onTabChange("students")}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "students"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-white hover:bg-slate-900/90"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Users
                className={`w-4 h-4 ${
                  activeTab === "students" ? "text-white" : "text-slate-400"
                }`}
              />
              <span>Manage Students</span>
            </div>
            <span
              className={`px-2 py-0.5 text-[10px] rounded-full font-bold border ${
                activeTab === "students"
                  ? "bg-white/20 text-white border-white/30"
                  : "bg-slate-800 text-slate-300 border-slate-700"
              }`}
            >
              {studentCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange("topics")}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "topics"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-white hover:bg-slate-900/90"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <BookOpen
                className={`w-4 h-4 ${
                  activeTab === "topics" ? "text-white" : "text-slate-400"
                }`}
              />
              <span>Curriculum &amp; Lessons</span>
            </div>
            <span
              className={`px-2 py-0.5 text-[10px] rounded-full font-bold border ${
                activeTab === "topics"
                  ? "bg-white/20 text-white border-white/30"
                  : "bg-slate-800 text-slate-300 border-slate-700"
              }`}
            >
              {topicCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange("study-plans")}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "study-plans"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-white hover:bg-slate-900/90"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <CalendarDays
                className={`w-4 h-4 ${
                  activeTab === "study-plans" ? "text-white" : "text-slate-400"
                }`}
              />
              <span>Student Study Plans</span>
            </div>
            <span
              className={`px-2 py-0.5 text-[10px] rounded-full font-bold border ${
                activeTab === "study-plans"
                  ? "bg-white/20 text-white border-white/30"
                  : "bg-slate-800 text-slate-300 border-slate-700"
              }`}
            >
              {planCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange("assessments")}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "assessments"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-white hover:bg-slate-900/90"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <ClipboardCheck
                className={`w-4 h-4 ${
                  activeTab === "assessments" ? "text-white" : "text-slate-400"
                }`}
              />
              <span>Assessment &amp; Interview Logs</span>
            </div>
            <span
              className={`px-2 py-0.5 text-[10px] rounded-full font-bold border ${
                activeTab === "assessments"
                  ? "bg-white/20 text-white border-white/30"
                  : "bg-slate-800 text-slate-300 border-slate-700"
              }`}
            >
              {assessmentCount}
            </span>
          </button>
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800/80 bg-slate-950/60">
        <p className="text-[11px] text-slate-500 text-center font-medium">
          LearnMate AI Admin Engine
        </p>
      </div>
    </aside>
  );
}

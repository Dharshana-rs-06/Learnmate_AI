import { useState, type ReactNode } from "react";
import {
  BarChart3,
  Bot,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  Menu,
  Settings,
  Sparkles,
  ShieldCheck,
  X,
  ChevronDown,
  LogOut,
  Flame,
  Clock,
  ChevronRight,
} from "lucide-react";
import type { AppView, StudentProfile } from "../../types/learning";
import { LevelBadge } from "../ui/LevelBadge";

interface AppShellProps {
  activeView: AppView;
  profile: StudentProfile;
  onNavigate: (view: AppView) => void;
  onGoToLanding: () => void;
  onLogout?: () => void;
  hideNavigation?: boolean;
  children: ReactNode;
}

interface NavSection {
  label: string;
  items: Array<{ view: AppView; label: string; icon: typeof LayoutDashboard }>;
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: "WORKSPACE",
    items: [
      { view: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { view: "study-plan", label: "My Study Plan", icon: CalendarDays },
    ],
  },
  {
    label: "AI & LEARNING",
    items: [
      { view: "tutor", label: "AI Tutor", icon: Bot },
      { view: "practice-quiz", label: "Practice Quizzes", icon: ClipboardCheck },
      { view: "progress", label: "My Progress", icon: BarChart3 },
    ],
  },
  {
    label: "PREFERENCES",
    items: [
      { view: "settings", label: "Settings", icon: Settings },
    ],
  },
];

export function AppShell({
  activeView,
  profile,
  onNavigate,
  onGoToLanding,
  onLogout,
  hideNavigation = false,
  children,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setSidebarOpen(false);
  };

  const allItems = NAV_SECTIONS.flatMap((s) => s.items);
  const activeItem = allItems.find((i) => i.view === activeView);

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-[#0B0F19] text-slate-300 border-r border-slate-800/80 w-64 select-none">
      <div className="p-5 space-y-6 overflow-y-auto custom-scrollbar">
        {/* Brand */}
        <button
          type="button"
          onClick={onGoToLanding}
          className="w-full flex items-center justify-between text-left group cursor-pointer pt-1"
        >
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-indigo-600 to-violet-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-600/30 group-hover:scale-105 transition-transform">
              <Sparkles className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <span className="font-extrabold text-base tracking-tight text-white block leading-tight">
                LearnMate AI
              </span>
              <span className="inline-block mt-0.5 text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-950/80 border border-indigo-800/60 text-indigo-400">
                Live AI Platform
              </span>
            </div>
          </div>
        </button>

        {/* Grouped Nav Links */}
        <nav aria-label="Main navigation" className="space-y-5">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="space-y-1">
              <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                {section.label}
              </p>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.view;
                return (
                  <button
                    key={item.view}
                    type="button"
                    onClick={() => handleSelect(item.view)}
                    className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-md shadow-indigo-600/30"
                        : "text-slate-400 hover:text-white hover:bg-slate-900/90 font-medium"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? "text-white" : "text-slate-400 group-hover:text-white"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}

          {profile.role === "admin" && (
            <div className="pt-2 border-t border-slate-800">
              <p className="px-3 text-[10px] font-bold tracking-wider text-rose-400 uppercase mb-1.5">
                ADMINISTRATION
              </p>
              <button
                type="button"
                onClick={() => handleSelect("admin")}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-rose-950/40 text-rose-300 hover:bg-rose-900/60 transition-colors cursor-pointer border border-rose-900/50"
              >
                <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Admin Portal</span>
              </button>
            </div>
          )}
        </nav>
      </div>

      {/* Student Profile Footer Card */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/60">
        <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/90 shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              {profile.name ? profile.name.charAt(0).toUpperCase() : "S"}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{profile.name}</p>
              <p className="text-[11px] text-slate-400 truncate">{profile.topic}</p>
            </div>
          </div>
          <LevelBadge level={profile.level} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex">
      {/* Desktop Fixed Sidebar */}
      {!hideNavigation && (
        <aside className="hidden lg:block shrink-0 w-64">
          <div className="fixed inset-y-0 left-0 w-64 z-30">{sidebarContent}</div>
        </aside>
      )}

      {/* Mobile / Tablet Drawer */}
      {!hideNavigation && sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full shadow-2xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="relative z-10 m-3 p-2 h-10 w-10 rounded-xl bg-slate-900 text-white border border-slate-800 shadow-md flex items-center justify-center cursor-pointer hover:bg-slate-800 transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Modern Header with Glassmorphism & High Contrast */}
        {!hideNavigation && (
          <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-colors"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <span className="text-sm font-bold text-slate-900 tracking-tight truncate">
                {activeItem?.label ?? "Workspace"}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-[11px] font-bold text-indigo-700 truncate max-w-[220px]">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse" />
                {profile.topic}
              </span>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
              {/* Streak Pill */}
              <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-100/80 border border-amber-300/80 text-amber-900 text-xs font-bold shadow-2xs tabular-nums">
                <Flame className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                <span>{profile.streakDays}d streak</span>
              </div>

              {/* Daily Target Pill */}
              <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold tabular-nums">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>{profile.dailyMinutes} min/day</span>
              </div>

              {/* Student Top-Right Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1.5 pl-2 pr-2.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 transition-all cursor-pointer shadow-xs hover:border-slate-300"
                >
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                    {profile.name ? profile.name.charAt(0).toUpperCase() : "S"}
                  </span>
                  <span className="text-xs font-semibold text-slate-800 hidden sm:inline max-w-[120px] truncate">
                    {profile.name}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      profileOpen ? "rotate-180 text-indigo-600" : ""
                    }`}
                  />
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 z-40 space-y-2.5 animate-in fade-in zoom-in-95 duration-150">
                      <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 truncate">{profile.name}</span>
                          <LevelBadge level={profile.level} />
                        </div>
                        {profile.email && (
                          <p className="text-[11px] text-slate-500 truncate">{profile.email}</p>
                        )}
                        <p className="text-[11px] font-semibold text-indigo-700 truncate pt-0.5">
                          {profile.topic}
                        </p>
                      </div>

                      <div className="space-y-1 pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            onNavigate("settings");
                          }}
                          className="w-full flex items-center gap-2.5 py-2 px-3 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                        >
                          <Settings className="w-3.5 h-3.5 text-slate-400" />
                          <span>Learning Settings</span>
                        </button>

                        {profile.role === "admin" && (
                          <button
                            type="button"
                            onClick={() => {
                              setProfileOpen(false);
                              onNavigate("admin");
                            }}
                            className="w-full flex items-center gap-2.5 py-2 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-rose-600" />
                            <span>Admin Portal</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            if (onLogout) onLogout();
                          }}
                          className="w-full flex items-center gap-2.5 py-2 px-3 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Log out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>
        )}

        <main
          className={
            hideNavigation
              ? "flex-1 w-full min-h-screen p-0 m-0 overflow-y-auto"
              : "flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-6xl w-full mx-auto"
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}

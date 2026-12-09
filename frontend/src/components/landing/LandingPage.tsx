import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  Check,
  ClipboardCheck,
  Compass,
  Menu,
  Sparkles,
  X,
} from "lucide-react";

interface LandingPageProps {
  hasExistingProfile?: boolean;
  existingStudentName?: string;
  onStartLearning: () => void;
  onLogin: () => void;
  onResumeDashboard?: () => void;
}

export function LandingPage({
  hasExistingProfile = false,
  existingStudentName,
  onStartLearning,
  onLogin,
  onResumeDashboard,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const features = [
    {
      icon: Compass,
      title: "Personalized Study Plans",
      description:
        "Day-by-day learning schedules calibrated to your placement score, target goal, and daily time budget.",
    },
    {
      icon: Bot,
      title: "AI-Powered Tutor",
      description:
        "Ask questions anytime and get clear, level-adapted explanations, analogies, and worked examples.",
    },
    {
      icon: ClipboardCheck,
      title: "Smart Practice Quizzes",
      description:
        "Test conceptual mastery with adaptive multiple-choice quizzes, instant grading, and answer explanations.",
    },
    {
      icon: BarChart3,
      title: "Progress Tracking",
      description:
        "Monitor study streaks, score trends, strong topics, and weak areas that need focused revision.",
    },
  ];

  const steps = [
    {
      num: "01.",
      title: "Share Your Goal & Schedule",
      detail: "Tell LearnMate AI what subject you want to learn, your target outcome, and how many minutes you have each day.",
    },
    {
      num: "02.",
      title: "Take a Quick Placement Check",
      detail: "Answer 5 calibrated diagnostic questions to pinpoint your starting level as Beginner, Intermediate, or Advanced.",
    },
    {
      num: "03.",
      title: "Follow Your Custom Study Plan",
      detail: "Work through a structured day-by-day curriculum designed specifically around your level and weak areas.",
    },
    {
      num: "04.",
      title: "Learn, Quiz & Track Mastery",
      detail: "Discuss tricky concepts with your AI Tutor, practice with targeted quizzes, and watch your scores climb.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A] flex flex-col">
      {/* Sticky Blurred Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>LearnMate AI</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#features"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#about"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            {hasExistingProfile && onResumeDashboard ? (
              <button
                type="button"
                onClick={onResumeDashboard}
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                Go to Dashboard
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onLogin}
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={onStartLearning}
                  className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
                >
                  Get Started
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              How It Works
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              About
            </a>
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogin();
                }}
                className="w-full py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onStartLearning();
                }}
                className="w-full py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Above-the-Fold Hero */}
      <main id="top" className="flex-1 relative overflow-hidden">
        {/* Subtle Ambient Background Gradient */}
        <div 
          className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" 
          aria-hidden="true"
        >
          <div 
            className="relative left-[calc(50%-11rem)] aspect-1155/678 w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-indigo-200 to-violet-200 opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
            style={{ clipPath: "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)" }}
          />
        </div>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24">
          {/* Centered Hero */}
          <div className="max-w-4xl mx-auto text-center space-y-6 flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50/90 border border-indigo-200/60 text-xs font-semibold text-indigo-700 shadow-soft">
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
              <span>Next-Gen Adaptive AI Study Companion</span>
            </div>

            <h1
              className="font-bold tracking-tight text-slate-900 leading-[1.08] -tracking-[0.03em]"
              style={{ fontSize: "clamp(2.5rem, 5.5vw, 4.25rem)", textWrap: "balance" }}
            >
              Learning That Adapts <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 bg-clip-text text-transparent">
                To Your Exact Pace
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal">
              Your personal AI learning companion. Discover your real baseline, follow a calibrated
              day-by-day study roadmap, ask questions anytime, and prove mastery with intelligent quizzes.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 pt-3">
              {hasExistingProfile && onResumeDashboard ? (
                <>
                  <button
                    type="button"
                    onClick={onResumeDashboard}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 rounded-xl shadow-soft hover:shadow-card hover:-translate-y-0.5 active:translate-y-0 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Resume Learning {existingStudentName ? `(${existingStudentName})` : ""}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onLogin}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-slate-700 bg-white border border-slate-200/80 rounded-xl shadow-soft hover:shadow-card hover:bg-slate-50 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Switch Account
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onStartLearning}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 rounded-xl shadow-soft hover:shadow-card hover:-translate-y-0.5 active:translate-y-0 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Start Learning – Free</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onLogin}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-slate-700 bg-white border border-slate-200/80 rounded-xl shadow-soft hover:shadow-card hover:bg-slate-50 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>

            <div className="pt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                5-question diagnostic placement
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                Structured daily curriculum
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                24/7 level-aware AI tutor
              </span>
            </div>
          </div>

          {/* Compact 4-Item Feature Strip */}
          <div id="features" className="mt-20 pt-12 border-t border-slate-200/80">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all group"
                  >
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100/60 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h2 className="text-base font-bold text-slate-900">{feat.title}</h2>
                    <p className="text-sm text-slate-500 mt-2 leading-relaxed">{feat.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="bg-white border-y border-slate-200/80 py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold mb-3">
                <span>The Learning Loop</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                A structured mastery workflow built around your schedule
              </h2>
              <p className="text-slate-500 mt-3 text-base leading-relaxed">
                Instead of passive video playlists, LearnMate AI diagnoses your exact competencies and
                delivers a targeted sequence of daily interactive lessons, tutoring, and milestone assessments.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((step) => (
                <div 
                  key={step.num} 
                  className="p-6 rounded-2xl bg-slate-50/60 border border-slate-200/80 shadow-soft hover:shadow-card hover:bg-white transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-xs font-mono font-bold text-indigo-600">
                      {step.num}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-4">{step.title}</h3>
                    <p className="text-sm text-slate-500 mt-2 leading-relaxed">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About & Conversion Section */}
        <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="bg-gradient-to-br from-white via-indigo-50/20 to-violet-50/30 border border-slate-200/80 rounded-3xl p-8 sm:p-12 lg:p-14 shadow-card flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100/70 text-indigo-800 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Ready to Excel</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Built for deep conceptual mastery, not endless guesswork
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                Whether you are preparing for technical placement exams, career transitions, or semester milestones, LearnMate AI transforms your study routine into measurable confidence.
              </p>
            </div>
            <div className="shrink-0 w-full lg:w-auto">
              <button
                type="button"
                onClick={hasExistingProfile && onResumeDashboard ? onResumeDashboard : onStartLearning}
                className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 rounded-xl shadow-soft hover:shadow-card hover:-translate-y-0.5 active:translate-y-0 transition-all whitespace-nowrap cursor-pointer"
              >
                <span>{hasExistingProfile ? "Open Student Dashboard" : "Create Your Free Study Plan"}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span className="font-medium text-slate-700">LearnMate AI · Personalized Learning Assistant</span>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
              How It Works
            </a>
            <a href="#about" className="hover:text-slate-900 transition-colors">
              About
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

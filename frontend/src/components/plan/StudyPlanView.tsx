import { useState, useMemo } from "react";
import { ArrowRight, BookOpen, Sparkles, Trophy } from "lucide-react";
import type {
  QuizAttempt,
  StudentProfile,
  StudyModule,
  StudyPlan,
} from "../../types/learning";
import { StudyPlanSkeleton } from "../ui/Skeleton";
import { TaskVerificationModal } from "../ui/TaskVerificationModal";
import { ChooseNewTopicModal } from "./ChooseNewTopicModal";
import { StudyPlanHeader, type PlanFilter } from "./StudyPlanHeader";
import { StudyModuleCard } from "./StudyModuleCard";

interface StudyPlanViewProps {
  profile: StudentProfile;
  studyPlan: StudyPlan | null;
  quizAttempts?: QuizAttempt[];
  regenerating: boolean;
  onToggleComplete: (day: number) => void;
  onStartModuleTutor: (module: StudyModule) => void;
  onQuizModule: (moduleTitle: string, day?: number, quizType?: "placement" | "practice") => void;
  onSwitchTopic?: (newTopic: string, dailyMinutes: number) => void;
}

export function StudyPlanView({
  profile,
  studyPlan,
  quizAttempts = [],
  regenerating,
  onToggleComplete,
  onStartModuleTutor,
  onQuizModule,
  onSwitchTopic,
}: StudyPlanViewProps) {
  const [filter, setFilter] = useState<PlanFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [verifyingModule, setVerifyingModule] = useState<StudyModule | null>(null);
  const [showTopicModal, setShowTopicModal] = useState(false);

  const modules = studyPlan?.modules ?? [];
  const completedCount = modules.filter((m) => m.completed).length;
  const isAllCompleted = modules.length > 0 && completedCount === modules.length;
  const totalMinutes = modules.reduce((sum, m) => sum + (m.estimatedMinutes || 0), 0);
  const totalHoursLabel = (totalMinutes / 60).toFixed(1);
  const currentDay = modules.find((m) => !m.completed)?.day ?? null;

  const filteredModules = useMemo(() => {
    return modules.filter((m) => {
      if (filter === "completed" && !m.completed) return false;
      if (filter === "active" && m.completed) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = m.title.toLowerCase().includes(q);
        const matchesDesc = m.description.toLowerCase().includes(q);
        const matchesConcepts = m.keyConcepts?.some((c) => c.toLowerCase().includes(q));
        const matchesGoal = m.practiceGoal?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc && !matchesConcepts && !matchesGoal) {
          return false;
        }
      }
      return true;
    });
  }, [modules, filter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* 1. 100% Track Completion Celebration Banner */}
      {isAllCompleted && (
        <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-indigo-50 border border-emerald-200 rounded-2xl p-6 shadow-xs animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shrink-0 shadow-sm">
                <Trophy className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Curriculum 100% Completed</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  Congratulations, {profile.name}! You mastered {profile.topic}!
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                  You have successfully completed all {modules.length} modules in this study track. Ready to expand your expertise? Choose your next topic to generate a fresh, personalized AI curriculum.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowTopicModal(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-indigo-600 rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer whitespace-nowrap self-start sm:self-center shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>Choose Next Topic</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Plan Header Summary & Progress / Filter Controls */}
      <StudyPlanHeader
        profile={profile}
        studyPlan={studyPlan}
        completedCount={completedCount}
        totalModules={modules.length}
        totalHoursLabel={totalHoursLabel}
        isAllCompleted={isAllCompleted}
        filter={filter}
        searchQuery={searchQuery}
        onFilterChange={setFilter}
        onSearchChange={setSearchQuery}
        onOpenTopicModal={() => setShowTopicModal(true)}
      />

      {/* 3. Study Plan Modules / Skeleton / Empty States */}
      {regenerating ? (
        <StudyPlanSkeleton />
      ) : !studyPlan || modules.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-900">No study plan available</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Generate an AI-tailored day-by-day study schedule calibrated to your level and daily time.
          </p>
          <button
            type="button"
            onClick={() => setShowTopicModal(true)}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            Choose a Topic to Start
          </button>
        </div>
      ) : filteredModules.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm font-medium text-slate-700">
            No modules match the selected filter.
          </p>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Show all days
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredModules.map((mod) => (
            <StudyModuleCard
              key={mod.day}
              module={mod}
              isCurrent={!mod.completed && mod.day === currentDay}
              quizAttempts={quizAttempts}
              onToggleComplete={onToggleComplete}
              onVerifyModule={setVerifyingModule}
              onStartModuleTutor={onStartModuleTutor}
              onQuizModule={onQuizModule}
            />
          ))}
        </div>
      )}

      {/* 4. Task Verification Modal */}
      {verifyingModule && (
        <TaskVerificationModal
          isOpen={Boolean(verifyingModule)}
          module={verifyingModule}
          onClose={() => setVerifyingModule(null)}
          onConfirmComplete={(mod) => {
            onToggleComplete(mod.day);
            setVerifyingModule(null);
          }}
          onGoToStudy={(mod) => {
            onStartModuleTutor(mod);
            setVerifyingModule(null);
          }}
          quizAttempts={quizAttempts}
          onTakeQuiz={(mod, day) => {
            onQuizModule(mod.title, day ?? mod.day, "placement");
            setVerifyingModule(null);
          }}
        />
      )}

      {/* 5. Choose New / Next Topic Modal */}
      <ChooseNewTopicModal
        isOpen={showTopicModal}
        currentTopic={profile.topic}
        onClose={() => setShowTopicModal(false)}
        onConfirmNewTopic={(newTopic: string, dailyMinutes: number) => {
          if (onSwitchTopic) {
            onSwitchTopic(newTopic, dailyMinutes);
          }
        }}
      />
    </div>
  );
}

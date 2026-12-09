import { useState } from "react";
import { Compass, Save, Trash2 } from "lucide-react";
import type { SkillLevel, StudentProfile } from "../../types/learning";
import { ConfirmModal } from "../ui/ConfirmModal";

interface SettingsViewProps {
  profile: StudentProfile;
  onUpdateProfile: (updates: Partial<StudentProfile>) => void;
  onRetakePlacement: () => void;
  onResetAll: () => void;
}

export function SettingsView({
  profile,
  onUpdateProfile,
  onRetakePlacement,
  onResetAll,
}: SettingsViewProps) {
  const [name, setName] = useState(profile.name);
  const [topic, setTopic] = useState(profile.topic);
  const [goal, setGoal] = useState(profile.goal);
  const [dailyMinutes, setDailyMinutes] = useState(profile.dailyMinutes);
  const [level, setLevel] = useState<SkillLevel>(profile.level);
  const [error, setError] = useState("");
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    if (topic.trim().length < 2) {
      setError("Learning topic cannot be empty.");
      return;
    }
    setError("");
    onUpdateProfile({
      name: name.trim(),
      topic: topic.trim(),
      goal: goal.trim() || "Master core concepts",
      dailyMinutes: Number(dailyMinutes) || 30,
      level,
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Learning Settings</h1>
          <p className="text-sm text-slate-600 mt-1">
            Customize your learning profile, daily commitment, and target subject.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="settings-name" className="block text-sm font-medium text-slate-700">
                Student Name
              </label>
              <input
                id="settings-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-topic" className="block text-sm font-medium text-slate-700">
                Learning Topic
              </label>
              <input
                id="settings-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="settings-goal" className="block text-sm font-medium text-slate-700">
              Learning Goal
            </label>
            <input
              id="settings-goal"
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="settings-time" className="block text-sm font-medium text-slate-700">
                Daily Study Time
              </label>
              <select
                id="settings-time"
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value={15}>15 minutes / day</option>
                <option value={30}>30 minutes / day</option>
                <option value={45}>45 minutes / day</option>
                <option value={60}>60 minutes / day</option>
                <option value={90}>90 minutes / day</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-level" className="block text-sm font-medium text-slate-700">
                Current Skill Level
              </label>
              <select
                id="settings-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          {error && <p className="text-sm font-medium text-red-600">{error}</p>}

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl hover:opacity-95 transition-opacity cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </section>

      {/* Curriculum & Assessment Actions */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Curriculum &amp; Account Actions</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-slate-100">
          <div>
            <p className="text-sm font-medium text-slate-900">Retake Placement Assessment</p>
            <p className="text-xs text-slate-500">
              Re-evaluate your starting skill level with a new 5-question diagnostic quiz.
            </p>
          </div>
          <button
            type="button"
            onClick={onRetakePlacement}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Retake Placement</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div>
            <p className="text-sm font-medium text-red-700">Reset Learning Workspace</p>
            <p className="text-xs text-slate-500">
              Clear your saved local profile, study plan, quiz history, and chat messages.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Reset Workspace</span>
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset all learning progress?"
        description="This will erase your student profile, study plan, AI tutor history, and quiz records from this browser and return you to the home page."
        confirmLabel="Reset Everything"
        destructive
        onConfirm={() => {
          setConfirmResetOpen(false);
          onResetAll();
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}

import { useState, useEffect } from "react";

interface TopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (topicData: {
    id?: string;
    title: string;
    description: string;
    category: string;
    difficulty: string;
    totalDays: number;
  }) => Promise<void>;
  initialData?: {
    id?: string;
    title: string;
    description: string;
    category: string;
    difficulty: string;
    totalDays?: number;
  } | null;
}

export function TopicModal({ isOpen, onClose, onSubmit, initialData }: TopicModalProps) {
  const [topicForm, setTopicForm] = useState({
    title: "",
    description: "",
    category: "Software Engineering",
    difficulty: "Beginner",
    totalDays: 7,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setTopicForm({
        title: initialData.title || "",
        description: initialData.description || "",
        category: initialData.category || "Software Engineering",
        difficulty: initialData.difficulty || "Beginner",
        totalDays: initialData.totalDays || 7,
      });
    } else {
      setTopicForm({
        title: "",
        description: "",
        category: "Software Engineering",
        difficulty: "Beginner",
        totalDays: 7,
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        id: initialData?.id,
        ...topicForm,
        totalDays: Math.max(1, Math.min(60, Number(topicForm.totalDays) || 7)),
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const isEditing = Boolean(initialData?.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {isEditing ? `Edit Topic: ${initialData?.title}` : "Create New Topic"}
            </h3>
            <p className="text-xs text-slate-500">
              Configure curriculum duration and milestone settings
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Topic Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Distributed Cloud Architecture"
              value={topicForm.title}
              onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Category</label>
              <input
                type="text"
                value={topicForm.category}
                onChange={(e) => setTopicForm({ ...topicForm, category: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Difficulty</label>
              <select
                value={topicForm.difficulty}
                onChange={(e) => setTopicForm({ ...topicForm, difficulty: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
                <option>All Levels</option>
              </select>
            </div>
          </div>

          {/* Curriculum Duration / Parts Configuration */}
          <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100 space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="topic-total-days" className="text-xs font-bold text-indigo-950">
                Curriculum Duration (Parts / Days)
              </label>
              <span className="text-[11px] font-bold text-indigo-700 bg-white px-2 py-0.5 rounded-md border border-indigo-200">
                {topicForm.totalDays} {topicForm.totalDays === 1 ? "Part" : "Parts"} / Quizzes
              </span>
            </div>
            <input
              id="topic-total-days"
              type="number"
              min={1}
              max={60}
              required
              value={topicForm.totalDays}
              onChange={(e) =>
                setTopicForm({ ...topicForm, totalDays: parseInt(e.target.value) || 1 })
              }
              className="w-full px-3 py-2 text-xs bg-white border border-indigo-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 font-semibold text-slate-900"
            />
            <p className="text-[11px] text-indigo-800/80 leading-relaxed">
              Default is 7. Admin can set how many daily parts are generated for this topic. Each part will require the student to take 1 practice quiz before milestone completion.
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Description</label>
            <textarea
              rows={3}
              required
              placeholder="Brief curriculum description..."
              value={topicForm.description}
              onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="py-2 px-3 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="py-2 px-4 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 cursor-pointer shadow-xs disabled:opacity-60"
            >
              {submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Topic"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

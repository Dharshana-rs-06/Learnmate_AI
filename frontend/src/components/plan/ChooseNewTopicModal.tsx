import { useState } from "react";
import { Sparkles, X, Check, BookOpen, Clock, ArrowRight } from "lucide-react";

interface ChooseNewTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTopic: string;
  onConfirmNewTopic: (topic: string, dailyMinutes: number) => void;
}

const CURATED_TOPICS = [
  {
    title: "Full-Stack Web Development",
    category: "Software Engineering",
    desc: "React component architecture, state management, REST APIs, and modern web deployment.",
  },
  {
    title: "Data Science & Machine Learning",
    category: "AI & Analytics",
    desc: "Python for analytics, Pandas, Scikit-learn, neural networks, and model evaluation.",
  },
  {
    title: "Cloud Computing & DevOps",
    category: "Infrastructure",
    desc: "Containerization with Docker, Kubernetes clusters, CI/CD automation, and cloud services.",
  },
  {
    title: "Cybersecurity Fundamentals",
    category: "Security & Defense",
    desc: "Threat analysis, cryptographic protocols, ethical penetration testing, and security auditing.",
  },
  {
    title: "Artificial Intelligence & LLMs",
    category: "Generative AI",
    desc: "Prompt engineering, Retrieval-Augmented Generation (RAG), vector embeddings, and API integrations.",
  },
  {
    title: "Mobile App Development",
    category: "Cross-Platform",
    desc: "React Native, native mobile lifecycles, offline storage, and responsive mobile interfaces.",
  },
];

export function ChooseNewTopicModal({
  isOpen,
  onClose,
  currentTopic,
  onConfirmNewTopic,
}: ChooseNewTopicModalProps) {
  const [selectedTopic, setSelectedTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [dailyMinutes, setDailyMinutes] = useState(30);

  if (!isOpen) return null;

  const activeTopic = customTopic.trim() || selectedTopic;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTopic) return;
    onConfirmNewTopic(activeTopic, dailyMinutes);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Track 100% Completed</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Choose Your Next Learning Topic
            </h3>
            <p className="text-xs text-slate-500">
              Select an area of study to generate your next calibrated, day-by-day study curriculum.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Curated Tracks */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Curated Curriculum Tracks
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CURATED_TOPICS.map((topic) => {
                const isCurrent = topic.title.toLowerCase() === currentTopic.toLowerCase();
                const isSelected = selectedTopic === topic.title && !customTopic.trim();
                return (
                  <button
                    key={topic.title}
                    type="button"
                    onClick={() => {
                      setSelectedTopic(topic.title);
                      setCustomTopic("");
                    }}
                    className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-1.5 ${
                      isSelected
                        ? "bg-indigo-50/80 border-indigo-500 ring-2 ring-indigo-500/10"
                        : "bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-semibold text-indigo-700 uppercase">
                          {topic.category}
                        </span>
                        {isCurrent && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-500">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">{topic.title}</p>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">{topic.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Or Custom Topic */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <label className="text-xs font-semibold text-slate-700 block">
              Or Enter a Custom Topic
            </label>
            <input
              type="text"
              placeholder="e.g. Distributed Systems, Rust Systems Programming, UI/UX Design..."
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* Daily Time Commitment */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Daily Study Target</label>
              <span className="text-xs font-bold text-indigo-600">{dailyMinutes} minutes / day</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[15, 30, 45, 60].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDailyMinutes(mins)}
                  className={`py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                    dailyMinutes === mins
                      ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!activeTopic}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl shadow-xs hover:opacity-95 disabled:opacity-40 transition-opacity cursor-pointer"
            >
              <span>Generate New Track</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { Award, Bot, CheckCircle2, RotateCcw, Sparkles, XCircle, Lock } from "lucide-react";
import type { QuizAttempt, GeneratedQuiz } from "../../types/learning";

interface QuizResultsSummaryProps {
  quiz: GeneratedQuiz;
  attempt: QuizAttempt;
  onRetake: () => void;
  onAskTutor?: (prompt: string) => void;
  onNextTopic?: () => void;
  onBackToPlan?: () => void;
  actionButtonLabel?: string;
}

export function QuizResultsSummary({
  quiz,
  attempt,
  onRetake,
  onAskTutor,
  onNextTopic,
  onBackToPlan,
  actionButtonLabel = "Configure Another Quiz",
}: QuizResultsSummaryProps) {
  const isMastered = attempt.percentage >= 80;
  const isPlacement = attempt.quizType === "placement";

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Score Card Banner */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-7 sm:p-9 space-y-6 shadow-card relative overflow-hidden">
        {/* Subtle decorative background glow */}
        <div
          className={`absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full blur-3xl pointer-events-none ${
            isMastered ? "bg-emerald-500/10" : "bg-indigo-500/10"
          }`}
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4.5">
            <span
              className={`w-16 h-16 rounded-2xl flex items-center justify-center font-extrabold text-2xl shadow-sm tabular-nums ${
                isMastered
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                  : "bg-indigo-50 text-indigo-700 border border-indigo-200/80"
              }`}
            >
              {attempt.percentage}%
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {attempt.score} of {attempt.total} Questions Correct
                </span>
                {isPlacement && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                    <Lock className="w-3 h-3 text-amber-700" />
                    Milestone Placement (Score Final)
                  </span>
                )}
                {isMastered && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <Award className="w-3 h-3 text-emerald-600" />
                    Mastery Achieved
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-1">
                {attempt.quizTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {onBackToPlan && (
              <button
                type="button"
                onClick={onBackToPlan}
                className="inline-flex items-center gap-2 px-4.5 py-2.5 text-xs sm:text-sm font-bold text-emerald-800 bg-emerald-50/90 hover:bg-emerald-100/90 border border-emerald-200/80 rounded-xl transition-all cursor-pointer shadow-2xs hover:shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Return to Study Plan</span>
              </button>
            )}
            {!isPlacement ? (
              <button
                type="button"
                onClick={onRetake}
                className="inline-flex items-center gap-2 px-4.5 py-2.5 text-xs sm:text-sm font-bold text-slate-700 bg-slate-100/80 hover:bg-slate-200/80 border border-slate-200 rounded-xl transition-all cursor-pointer shadow-2xs"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Quiz</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>Score Recorded (Final)</span>
              </span>
            )}
            {onNextTopic && (
              <button
                type="button"
                onClick={onNextTopic}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 rounded-xl shadow-sm hover:shadow-glow transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isPlacement ? "Return to Learning" : actionButtonLabel}</span>
              </button>
            )}
          </div>
        </div>

        {/* Weak Areas Notice */}
        {attempt.weakAreas && attempt.weakAreas.length > 0 && (
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1.5">
            <p className="text-xs font-bold text-amber-900">Recommended Areas for Focused Revision:</p>
            <div className="flex flex-wrap gap-2">
              {attempt.weakAreas.map((area) => (
                <span
                  key={area}
                  className="px-2.5 py-1 text-xs font-medium rounded-lg bg-white border border-amber-200 text-amber-900"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Question by Question Review */}
      <section className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 px-1">Detailed Question Explanations</h3>
        <div className="space-y-3.5">
          {quiz.questions.map((q, idx) => {
            const userAnswer = attempt.selectedAnswers[idx];
            const isCorrect = userAnswer === q.correctIndex;

            return (
              <div
                key={q.id || idx}
                className={`p-5 rounded-2xl bg-white border transition-all ${
                  isCorrect ? "border-slate-200" : "border-rose-200 bg-rose-50/20"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 shrink-0">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-500" />
                      )}
                    </span>
                    <div className="space-y-2">
                      <p className="text-sm font-bold text-slate-900">
                        {idx + 1}. {q.question}
                      </p>

                      <div className="text-xs space-y-1">
                        <p className={isCorrect ? "text-emerald-700 font-semibold" : "text-rose-700 font-medium"}>
                          Your answer: {q.options[userAnswer] || "Not answered"}
                        </p>
                        {!isCorrect && (
                          <p className="text-emerald-700 font-semibold">
                            Correct answer: {q.options[q.correctIndex]}
                          </p>
                        )}
                      </div>

                      {q.explanation && (
                        <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-600 leading-relaxed">
                          <span className="font-bold text-slate-700 block mb-0.5">Explanation:</span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  </div>

                  {onAskTutor && (
                    <button
                      type="button"
                      onClick={() =>
                        onAskTutor(
                          `Can you help clarify why "${q.options[q.correctIndex]}" is the correct answer for: "${q.question}"?`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors shrink-0 cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>Ask AI Tutor</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

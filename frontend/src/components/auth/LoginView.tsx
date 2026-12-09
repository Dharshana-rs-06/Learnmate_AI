import { useState } from "react";
import { ArrowLeft, ArrowRight, Sparkles, UserCheck, ShieldCheck, User, UserPlus, LogIn } from "lucide-react";
import type { StudentProfile } from "../../types/learning";
import { LevelBadge } from "../ui/LevelBadge";
import { loginUser, loginAdmin, loginStudent, registerUser } from "../../services/api";

interface LoginViewProps {
  existingProfile: StudentProfile | null;
  onResumeExisting: () => void;
  onQuickSignIn: (name: string, email: string) => void;
  onAdminLogin?: (profile: any) => void;
  onStudentLoginSuccess?: (profile: any) => void;
  onGoToOnboarding: () => void;
  onBackToLanding: () => void;
  onGoToAdminLogin?: () => void;
  initialRole?: "student" | "admin";
}

export function LoginView({
  existingProfile,
  onResumeExisting,
  onQuickSignIn,
  onAdminLogin,
  onStudentLoginSuccess,
  onGoToOnboarding,
  onBackToLanding,
  onGoToAdminLogin,
  initialRole = "student",
}: LoginViewProps) {
  const [role, setRole] = useState<"student" | "admin">(initialRole);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("Full-Stack Web Development");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // 1. Admin Flow
    if (role === "admin") {
      if (!email.trim() || !password.trim()) {
        setError("Please enter the administrator email and password.");
        return;
      }
      setLoading(true);
      try {
        const { student } = await loginAdmin(email.trim(), password);
        if (student.role !== "admin") {
          setError("This account does not have administrative privileges.");
          return;
        }
        if (onAdminLogin) {
          onAdminLogin(student);
        }
      } catch (err: any) {
        setError(err.message || "Failed to log in as admin. Default is admin@learnmate.ai / admin123");
      } finally {
        setLoading(false);
      }
      return;
    }

    // 2. Student Registration Flow
    if (role === "student" && authMode === "register") {
      if (!name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (!email.trim() || !password.trim()) {
        setError("Please provide both email and password for your new account.");
        return;
      }
      setLoading(true);
      try {
        const { student } = await registerUser({
          name: name.trim(),
          email: email.trim(),
          password: password.trim(),
          topic: topic.trim() || "Full-Stack Web Development",
          role: "student",
        });
        if (onStudentLoginSuccess) {
          onStudentLoginSuccess(student);
        } else {
          onQuickSignIn(student.name, student.email);
        }
      } catch (err: any) {
        setError(err.message || "Registration failed. If you already have an account, switch to Sign In.");
      } finally {
        setLoading(false);
      }
      return;
    }

    // 3. Student Login Flow
    if (role === "student" && authMode === "login") {
      if (!email.trim() || !password.trim()) {
        setError("Please enter your student email address and password.");
        return;
      }
      setLoading(true);
      try {
        const { student } = await loginStudent(email.trim(), password);
        if (onStudentLoginSuccess) {
          onStudentLoginSuccess(student);
        } else {
          onQuickSignIn(student.name, student.email);
        }
      } catch (err: any) {
        setError(err.message || "Invalid email or password. You can also create a new student account below.");
      } finally {
        setLoading(false);
      }
      return;
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto space-y-6">
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <div className="relative overflow-hidden bg-white border border-slate-200/80 rounded-3xl p-7 sm:p-9 shadow-card space-y-6">
          {/* Top subtle gradient accent line */}
          <div
            className={`absolute top-0 inset-x-0 h-1 ${
              role === "admin"
                ? "bg-gradient-to-r from-rose-500 to-red-600"
                : "bg-gradient-to-r from-indigo-500 to-violet-600"
            }`}
          />

          {/* Header */}
          <div className="flex items-center gap-3">
            <span
              className={`w-10 h-10 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-sm ${
                role === "admin"
                  ? "bg-gradient-to-br from-rose-600 to-red-700 shadow-rose-500/20"
                  : "bg-gradient-to-br from-indigo-600 to-violet-600 shadow-indigo-500/20"
              }`}
            >
              {role === "admin" ? <ShieldCheck className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                {role === "admin"
                  ? "Administrator Portal"
                  : authMode === "register"
                  ? "Create Student Account"
                  : "Student Sign In"}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {role === "admin"
                  ? "Manage students, topics, quizzes, and curriculum"
                  : authMode === "register"
                  ? "Join LearnMate AI and track your learning progress"
                  : "Access your personalized study plan, AI tutor, and progress"}
              </p>
            </div>
          </div>

          {/* Role Toggle Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-100/80 border border-slate-200/60 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setRole("student");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                role === "student"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Student</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole("admin");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                role === "admin"
                  ? "bg-white text-rose-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>

          {/* Student Auth Mode Tabs (Sign In vs Register) */}
          {role === "student" && (
            <div className="flex border-b border-slate-200/80">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setError("");
                }}
                className={`flex-1 pb-3 text-xs font-bold text-center transition-colors cursor-pointer border-b-2 ${
                  authMode === "login"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                <div className="inline-flex items-center gap-1.5">
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setError("");
                }}
                className={`flex-1 pb-3 text-xs font-bold text-center transition-colors cursor-pointer border-b-2 ${
                  authMode === "register"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                <div className="inline-flex items-center gap-1.5">
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Account</span>
                </div>
              </button>
            </div>
          )}

          {/* Existing Student Session Prompt */}
          {role === "student" && existingProfile && authMode === "login" && (
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-bold text-slate-900 truncate">
                    {existingProfile.name}
                  </span>
                </div>
                <LevelBadge level={existingProfile.level} />
              </div>
              <p className="text-xs text-slate-600 font-medium">
                Active track: <span className="font-semibold text-slate-800">{existingProfile.topic}</span>
              </p>
              <button
                type="button"
                onClick={onResumeExisting}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl hover:opacity-95 shadow-xs transition-opacity cursor-pointer"
              >
                <span>Continue Session</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Main Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {role === "student" && authMode === "register" && (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="reg-name" className="block text-xs font-bold text-slate-700">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Akash"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 placeholder:text-slate-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reg-topic" className="block text-xs font-bold text-slate-700">
                    Primary Learning Track
                  </label>
                  <select
                    id="reg-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900"
                  >
                    <option value="Full-Stack Web Development">Full-Stack Web Development</option>
                    <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
                    <option value="Python Programming">Python Programming</option>
                    <option value="Machine Learning">Machine Learning</option>
                  </select>
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-bold text-slate-700">
                {role === "admin" ? "Administrator Email" : "Email Address"}
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  role === "admin"
                    ? "admin@learnmate.ai"
                    : authMode === "register"
                    ? "student@learnmate.ai"
                    : "e.g., student@learnmate.ai"
                }
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-xs font-bold text-slate-700">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-900 placeholder:text-slate-400"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium leading-relaxed">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-4 text-xs sm:text-sm font-bold text-white rounded-xl transition-all cursor-pointer shadow-sm hover:shadow-glow hover:-translate-y-0.5 disabled:opacity-40 disabled:pointer-events-none ${
                role === "admin"
                  ? "bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700"
                  : "bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600"
              }`}
            >
              {loading
                ? "Processing..."
                : role === "admin"
                ? "Enter Admin Portal"
                : authMode === "register"
                ? "Create Account & Start Learning"
                : "Sign in as Student"}
            </button>
          </form>

          {role === "student" && (
            <div className="pt-2 border-t border-slate-100 flex flex-col items-center gap-2 text-xs text-slate-500">
              {authMode === "login" ? (
                <p>
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("register");
                      setError("");
                    }}
                    className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    Create student account
                  </button>
                </p>
              ) : (
                <p>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("login");
                      setError("");
                    }}
                    className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    Sign in
                  </button>
                </p>
              )}
              <p>
                Want to test your skills first?{" "}
                <button
                  type="button"
                  onClick={onGoToOnboarding}
                  className="font-semibold text-slate-700 underline cursor-pointer"
                >
                  Diagnostic Placement Check
                </button>
              </p>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 text-center">
            {role === "student" ? (
              <button
                type="button"
                onClick={() => {
                  if (onGoToAdminLogin) onGoToAdminLogin();
                  else setRole("admin");
                }}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
              >
                Administrator? Go to Admin Portal (/admin/login) →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setRole("student")}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer"
              >
                ← Back to Student Login
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

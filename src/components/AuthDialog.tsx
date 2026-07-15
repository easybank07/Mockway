import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { X, Mail, Lock, User, ShieldCheck } from "lucide-react";

interface AuthDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthDialog: React.FC<AuthDialogProps> = ({ isOpen, onClose }) => {
  const { login, signInWithGoogle } = useApp();
  const [role, setRole] = useState<"student" | "admin">("student");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isRegister, setIsRegister] = useState(false);

  if (!isOpen) return null;

  const handleQuickLogin = (selectedRole: "student" | "admin") => {
    if (selectedRole === "admin") {
      login("admin", "bijendradhaka0@gmail.com", "Bijendra Dhaka (Admin)");
    } else {
      login("student", "aspirant.student@mockway.in", "Rajesh Kumar");
    }
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    // Check if the email corresponds to the bootstrapped admin
    const resolvedRole = email.trim().toLowerCase() === "bijendradhaka0@gmail.com" ? "admin" : role;
    login(resolvedRole, email, name || email.split("@")[0]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        id="auth-modal"
        className="relative w-full max-w-md p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl transition-all"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Title */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome to <span className="text-indigo-600 dark:text-indigo-400">MockWay</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Access India's top bilingual testing portal
          </p>
        </div>

        {/* Tabs */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-6">
          <button
            onClick={() => { setRole("student"); setIsRegister(false); }}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
              role === "student" && !isRegister
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
            }`}
          >
            Student Port
          </button>
          <button
            onClick={() => { setRole("admin"); setIsRegister(false); }}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
              role === "admin"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
            }`}
          >
            Admin Panel
          </button>
        </div>

        {/* Google OAuth Login (Primary for Workspace integrations) */}
        {role === "student" && (
          <button
            type="button"
            onClick={async () => {
              await signInWithGoogle();
              onClose();
            }}
            className="w-full mb-4 py-2.5 px-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-98 shadow-sm cursor-pointer"
          >
            {/* Google Icon (SVG) */}
            <svg className="h-4.5 w-4.5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Sign in with Google (Workspace Sync)</span>
          </button>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                placeholder={role === "admin" ? "admin@mockway.com" : "aspirant@mockway.in"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Password (Simulated)
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/20 active:scale-98 transition-all duration-150 text-sm"
          >
            {isRegister ? "Create Account" : role === "admin" ? "Launch Admin Portal" : "Student Login"}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200 dark:border-slate-800" />
          </div>
          <span className="relative bg-white dark:bg-slate-900 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Quick Sandbox Access
          </span>
        </div>

        {/* Quick Sandbox Access */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleQuickLogin("student")}
            className="flex items-center justify-center gap-2 py-2 px-3 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 rounded-xl text-xs font-bold transition-all active:scale-95"
          >
            <User className="h-4 w-4" />
            Student Account
          </button>
          <button
            onClick={() => handleQuickLogin("admin")}
            className="flex items-center justify-center gap-2 py-2 px-3 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs font-bold transition-all active:scale-95"
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Account
          </button>
        </div>

        {/* Sub text */}
        {role === "student" && (
          <p className="text-center text-xs text-slate-400 mt-6 font-medium">
            {isRegister ? "Already registered?" : "New to MockWay?"}{" "}
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
            >
              {isRegister ? "Sign In" : "Create an Account"}
            </button>
          </p>
        )}

        {role === "admin" && (
          <p className="text-center text-xs text-slate-400 mt-6 font-medium">
            Note: Admin privileges are bootstrapped to <br />
            <span className="font-bold text-slate-600 dark:text-slate-300">bijendradhaka0@gmail.com</span>
          </p>
        )}
      </div>
    </div>
  );
};

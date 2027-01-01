import React from "react";
import { Navigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { isDemoMode, useAuth } from "../src/hooks/useAuth";

export default function Login() {
  const {
    session,
    loading,
    authError,
    clearAuthError,
    signInWithEmail,
    signInWithGoogle,
  } = useAuth();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F5F1] flex items-center justify-center">
        <div className="w-8 h-8 border-[3px] border-[#E5DBD0] border-t-[#6B4A35] rounded-full animate-spin" />
      </div>
    );
  }

  if (isDemoMode || session) {
    return <Navigate to="/" replace />;
  }

  const displayError = formError || authError;

  async function handleEmailSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    clearAuthError();
    setIsSubmitting(true);
    try {
      const err = await signInWithEmail(email, password);
      if (err) setFormError(err);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleClick() {
    setFormError(null);
    clearAuthError();
    setIsSubmitting(true);
    const err = await signInWithGoogle();
    if (err) {
      setFormError(err);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F5F1] text-[#2B2119] flex items-center justify-center p-6">
      <div className="w-full max-w-[400px] bg-white rounded-2xl shadow-lg border border-[#E8E0D7] p-8 space-y-6">
        <div className="text-center space-y-2">
          <img
            src="/logo-banner.png"
            alt="NorkorReach Coffee"
            className="h-16 w-auto mx-auto object-contain"
          />
          <p className="text-sm text-[#8B7B6E]">Sign in to NorkorReach POS</p>
        </div>

        {displayError && (
          <div className="rounded-lg bg-[#FADEDF] text-[#B8413E] px-3.5 py-2.5 text-xs">
            {displayError}
          </div>
        )}

        <form onSubmit={handleEmailSubmit} className="space-y-4 text-sm">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#8B7B6E]">Email</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@norkorreach.com"
              className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#8B7B6E]">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full h-11 px-3.5 rounded-lg border border-[#E5DDD3] text-[#2B2119] focus:outline-none focus:border-[#6B4A35]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 rounded-xl bg-[#6B4A35] hover:bg-[#583B29] text-white font-semibold transition cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-[#EFE8DF]" />
          <span className="text-xs text-[#8B7B6E]">or</span>
          <div className="flex-1 h-px bg-[#EFE8DF]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleClick}
          disabled={isSubmitting}
          className="w-full h-11 rounded-xl border border-[#E5DDD3] bg-white hover:bg-[#FAF7F3] text-[#2B2119] font-medium text-sm flex items-center justify-center gap-2.5 transition cursor-pointer disabled:opacity-60"
        >
          <FcGoogle size={20} />
          <span>Continue with Google</span>
        </button>

        <p className="text-center text-xs text-[#8B7B6E]">
          Staff access only. Contact admin for an account.
        </p>
      </div>
    </div>
  );
}

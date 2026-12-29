import { useState } from "react";
import {
  X,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowLeft,
  Sparkles,
  FileText,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { closeAuthModal, setAuthMode } from "../redux/features/uiSlice";
import { registerUser, authenticatedUser } from "../redux/features/authSlice";
import type { AuthMode } from "../redux/features/uiSlice";

export default function AuthModal() {
  const dispatch = useAppDispatch();

  // Redux state
  const isOpen = useAppSelector((state) => state.ui.isAuthOpen);
  const mode = useAppSelector((state) => state.ui.authMode);
  const authStatus = useAppSelector((state) => state.auth.status);
  const authError = useAppSelector((state) => state.auth.error);

  // Local form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");

  if (!isOpen) return null;

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const switchMode = (newMode: AuthMode) => {
    dispatch(setAuthMode(newMode));
    resetForm();
  };

  const handleClose = () => {
    dispatch(closeAuthModal());
    resetForm();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mode === "signup" && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (mode !== "forget" && password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      if (mode === "signup") {
        await dispatch(
          registerUser({
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        ).unwrap();

        resetForm();
        dispatch(setAuthMode("login"));
        return;
      }

      if (mode === "login") {
        await dispatch(
          authenticatedUser({
            email: email.trim(),
            password,
          }),
        ).unwrap();

        handleClose();
      }
    } catch (error) {
      setError(
        typeof error === "string"
          ? error
          : "Something went wrong. Please try again.",
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-950/50 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className="relative my-auto w-full max-w-107.5 rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl sm:p-8">
        {/* Close */}
        <button
          onClick={handleClose}
          aria-label="Close authentication"
          className="absolute right-5 top-5 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        >
          <X size={19} />
        </button>

        {/* Brand */}
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-200">
            {mode === "forget" ? <Lock size={25} /> : <FileText size={25} />}
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            {mode === "login" && "Welcome back"}
            {mode === "signup" && "Create your account"}
            {mode === "forget" && "Forgot password?"}
          </h2>

          <p className="mt-2 max-w-xs text-sm leading-6 text-gray-500">
            {mode === "login" &&
              "Sign in to continue your conversations with your documents."}

            {mode === "signup" &&
              "Create an account and unlock the power of AI document chat."}

            {mode === "forget" &&
              "Enter your email address to receive password reset instructions."}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Full name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Email address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
              />
            </div>
          </div>

          {mode !== "forget" && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">
                  Password
                </label>

                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => switchMode("forget")}
                    className="text-xs font-semibold text-violet-600 hover:text-violet-700"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-11 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {mode === "signup" && (
                <p className="mt-1.5 text-xs text-gray-400">
                  Use at least 8 characters.
                </p>
              )}
            </div>
          )}

          {mode === "signup" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Confirm password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-11 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>
          )}

          {error || authError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
              {error || authError}
            </p>
          )}

          <button
            type="submit"
            disabled={authStatus === "loading"}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {authStatus === "loading"
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : mode === "signup"
                  ? "Create account"
                  : "Send reset instructions"}
          </button>
        </form>

        {/* Switch mode */}
        <div className="mt-6 text-center text-sm text-gray-500">
          {mode === "login" && (
            <>
              Don't have an account?{" "}
              <button
                onClick={() => switchMode("signup")}
                className="font-semibold text-violet-600 hover:text-violet-700"
              >
                Sign up
              </button>
            </>
          )}

          {mode === "signup" && (
            <>
              Already have an account?{" "}
              <button
                onClick={() => switchMode("login")}
                className="font-semibold text-violet-600 hover:text-violet-700"
              >
                Sign in
              </button>
            </>
          )}

          {mode === "forget" && (
            <button
              onClick={() => switchMode("login")}
              className="inline-flex items-center gap-1 font-semibold text-violet-600 hover:text-violet-700"
            >
              <ArrowLeft size={15} />
              Back to sign in
            </button>
          )}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 border-t border-gray-100 pt-5">
          <Sparkles size={14} className="text-violet-500" />
          <p className="text-[11px] text-gray-400">
            Your documents deserve smarter conversations.
          </p>
        </div>
      </div>
    </div>
  );
}

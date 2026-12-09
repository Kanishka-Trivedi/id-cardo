"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, ArrowLeft, CheckCircle2, Eye, EyeOff } from "@/components/ui/icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ResetPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handleSendLink = (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setErrorMsg("Please enter a valid registered email address.");
      return;
    }
    setErrorMsg("");
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStep(2);
    }, 500);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setErrorMsg("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match. Please enter the same password twice.");
      return;
    }
    setErrorMsg("");
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setCompleted(true);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col justify-between p-4">
      <header className="max-w-md mx-auto w-full pt-8 flex items-center justify-between">
        <Link href="/signin" className="flex items-center gap-2 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
        <span className="font-semibold text-[var(--text-primary)] text-sm">ID Cardo Recovery</span>
      </header>

      <main className="max-w-md mx-auto w-full py-8">
        <div className="bg-[var(--bg-card)] text-[var(--text-primary)] rounded-2xl p-6 sm:p-8 shadow-lg border border-[var(--border-subtle)] text-center space-y-6">
          <div className="w-12 h-12 bg-[var(--bg-secondary)] text-[var(--text-primary)] rounded-full flex items-center justify-center mx-auto border border-[var(--border-subtle)]">
            <Lock className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-[var(--text-primary)] tracking-tight">
              {step === 1 ? "Reset Account Password" : "Create New Password"}
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              {step === 1
                ? "Enter your verified School Admin email address to receive password reset authorization:"
                : `Enter new School Admin credentials for ${email}:`}
            </p>
          </div>

          {!completed ? (
            step === 1 ? (
              <form key="reset-step-1" onSubmit={handleSendLink} noValidate className="space-y-4 text-xs text-left id-step-enter">
                <div>
                  <label className="block font-medium text-[var(--text-primary)] mb-1">Registered Institutional Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      placeholder="principal@school.edu.in"
                      className="w-full pl-9 pr-3 py-2 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:bg-[var(--bg-card)] transition-colors"
                      required
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div role="alert" className="p-2.5 rounded-lg bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-400">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-medium rounded-lg shadow-2xs transition-colors text-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <span>{submitting ? "Sending Reset Token..." : "Send Password Reset Link"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <form key="reset-step-2" onSubmit={handleResetPassword} noValidate className="space-y-4 text-xs text-left id-step-enter">
                <div>
                  <label className="block font-semibold text-[var(--text-primary)] mb-1">New Security Password</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Min 8 chars, letters & numbers"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      className="w-full p-2.5 pr-9 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                      className="absolute right-2.5 top-2 p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[var(--text-primary)] mb-1">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Repeat new password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      className="w-full p-2.5 pr-9 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      className="absolute right-2.5 top-2 p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <div role="alert" className="p-2.5 rounded-lg bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-400">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-medium rounded-lg shadow-2xs transition-colors text-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <span>{submitting ? "Updating Password..." : "Set New Password & Sign In"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Password updated successfully!</span>
              </div>
              <Link
                href="/signin"
                className="inline-flex items-center justify-center w-full py-2.5 px-4 bg-[#18181B] dark:bg-[#2C303A] hover:bg-[#27272A] dark:hover:bg-white text-white font-bold rounded-xl text-xs transition-colors"
              >
                Return to Sign In
              </Link>
            </div>
          )}
        </div>
      </main>

      <footer className="text-center text-xs text-[var(--text-muted)] pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Credential Recovery
      </footer>
    </div>
  );
}

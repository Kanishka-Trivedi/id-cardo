"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, ArrowLeft, CheckCircle2, ShieldAlert } from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("rajesh@apexidsolutions.in");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handleSendLink = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStep(2);
    }, 500);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setCompleted(true);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#F6F1E9] text-[#2B2118] flex flex-col justify-between p-4">
      <header className="max-w-md mx-auto w-full pt-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-xs text-[#7A6A58] hover:text-[#2B2118]">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
        <span className="font-extrabold text-[#2B2118] text-sm">ID Cardo Recovery</span>
      </header>

      <main className="max-w-md mx-auto w-full py-8">
        <div className="bg-[#FBF8F3] text-[#2B2118] rounded-3xl p-6 sm:p-8 shadow-xl border border-[#D9CDB8] text-center space-y-6">
          <div className="w-12 h-12 bg-[#E9DFCF] text-[#8A5A2B] rounded-full flex items-center justify-center mx-auto border border-[#D9CDB8]">
            <Lock className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h1 className="text-lg font-bold text-[#2B2118]">
              {step === 1 ? "Reset Account Password" : "Create New Password"}
            </h1>
            <p className="text-xs text-[#7A6A58]">
              {step === 1
                ? "Enter your verified organizational email address to receive password reset authorization:"
                : `Enter new enterprise credentials for ${email}:`}
            </p>
          </div>

          {!completed ? (
            step === 1 ? (
              <form onSubmit={handleSendLink} className="space-y-4 text-xs text-left">
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">Registered Work Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#7A6A58] absolute left-3 top-2.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-[#F6F1E9] border border-[#D9CDB8] rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#8A5A2B]/30 focus:bg-[#FBF8F3]"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-[#8A5A2B] hover:bg-[#B5651D] text-[#FBF8F3] font-bold rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <span>{submitting ? "Sending Reset Token..." : "Send Password Reset Link"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4 text-xs text-left">
                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">New Security Password</label>
                  <input
                    type="password"
                    placeholder="Min 10 chars, symbols & numbers"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full p-2.5 bg-[#F6F1E9] border border-[#D9CDB8] rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#8A5A2B]/30"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#2B2118] mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Repeat new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full p-2.5 bg-[#F6F1E9] border border-[#D9CDB8] rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#8A5A2B]/30"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-[#8A5A2B] hover:bg-[#B5651D] text-[#FBF8F3] font-bold rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <span>{submitting ? "Updating Password..." : "Set New Password & Sign In"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-[#E9DFCF] border border-[#D9CDB8] rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-[#4E6E58]">
                <CheckCircle2 className="w-4 h-4 text-[#4E6E58]" />
                <span>Password updated successfully!</span>
              </div>
              <Link
                href="/"
                className="inline-flex items-center justify-center w-full py-2.5 px-4 bg-[#2B2118] hover:bg-[#8A5A2B] text-[#FBF8F3] font-bold rounded-xl text-xs transition-colors"
              >
                Return to Sign In
              </Link>
            </div>
          )}
        </div>
      </main>

      <footer className="text-center text-xs text-[#7A6A58] pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Credential Recovery
      </footer>
    </div>
  );
}

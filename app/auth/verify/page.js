"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowRight, ArrowLeft, KeyRound, RefreshCw, CheckCircle2 } from "@/components/ui/icons";

export default function OtpVerificationPage() {
  const router = useRouter();
  const [otp, setOtp] = useState(["4", "8", "1", "9", "2", "0"]);
  const [timer, setTimer] = useState(45);
  const [verifying, setVerifying] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleDigitChange = (index, value) => {
    if (value.length > 1) value = value.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
  };

  const handleVerify = (e) => {
    e.preventDefault();
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      setSuccess(true);
      setTimeout(() => {
        router.push("/school");
      }, 1200);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col justify-between p-4">
      <header className="max-w-md mx-auto w-full pt-8 flex items-center justify-between">
        <Link href="/signin" className="flex items-center gap-2 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
        <span className="font-semibold text-[var(--text-primary)] text-sm">ID Cardo Auth</span>
      </header>

      <main className="max-w-md mx-auto w-full py-8">
        <div className="bg-[var(--bg-card)] text-[var(--text-primary)] rounded-2xl p-6 sm:p-8 shadow-lg border border-[var(--border-subtle)] text-center space-y-6">
          <div className="w-12 h-12 bg-[var(--bg-secondary)] text-amber-700 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto border border-[var(--border-subtle)]">
            <KeyRound className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-[var(--text-primary)] tracking-tight">Two-Factor Authentication</h1>
            <p className="text-xs text-[var(--text-muted)]">
              Enter the 6-digit verification code sent to your registered official phone and email:
            </p>
            <div className="text-xs font-medium tabular-nums text-[var(--text-primary)]">
              d***@dpsrkp.net (+91 98110 *****)
            </div>
          </div>

          {success ? (
            <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>Identity Verified! Redirecting to dashboard...</span>
            </div>
          ) : (
            <form onSubmit={handleVerify} className="space-y-6">
              {/* 6 Digit Input Boxes */}
              <div className="flex items-center justify-center gap-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    className="w-11 h-12 text-center text-lg font-semibold tabular-nums bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:bg-[var(--bg-card)] text-[var(--text-primary)] transition-colors"
                  />
                ))}
              </div>

              <div className="text-xs text-[var(--text-muted)] flex items-center justify-center gap-1">
                <span>Didn&apos;t receive code?</span>
                {timer > 0 ? (
                  <span className="font-semibold tabular-nums text-[var(--text-primary)]">Resend in {timer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTimer(45)}
                    className="font-semibold text-[var(--text-primary)] hover:text-[var(--text-primary)] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Resend OTP</span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={verifying}
                className="w-full py-2.5 px-4 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-medium rounded-lg shadow-2xs transition-colors text-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <span>{verifying ? "Verifying Code..." : "Verify & Launch Session"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="text-center text-xs text-[var(--text-muted)] pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Encrypted Authentication Gateway
      </footer>
    </div>
  );
}

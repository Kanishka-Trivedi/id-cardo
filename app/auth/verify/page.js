"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowRight, ArrowLeft, KeyRound, RefreshCw, CheckCircle2 } from "lucide-react";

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
    <div className="min-h-screen bg-[#F6F1E9] text-[#2B2118] flex flex-col justify-between p-4">
      <header className="max-w-md mx-auto w-full pt-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-xs text-[#7A6A58] hover:text-[#2B2118]">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
        <span className="font-extrabold text-[#2B2118] text-sm">ID Cardo Auth</span>
      </header>

      <main className="max-w-md mx-auto w-full py-8">
        <div className="bg-[#FBF8F3] text-[#2B2118] rounded-3xl p-6 sm:p-8 shadow-xl border border-[#D9CDB8] text-center space-y-6">
          <div className="w-12 h-12 bg-[#E9DFCF] text-[#B5651D] rounded-full flex items-center justify-center mx-auto border border-[#D9CDB8]">
            <KeyRound className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h1 className="text-lg font-bold text-[#2B2118]">Two-Factor Authentication</h1>
            <p className="text-xs text-[#7A6A58]">
              Enter the 6-digit verification code sent to your registered official phone and email:
            </p>
            <div className="font-mono text-xs font-semibold text-[#2B2118]">
              d***@dpsrkp.net (+91 98110 *****)
            </div>
          </div>

          {success ? (
            <div className="p-4 bg-[#E9DFCF] border border-[#D9CDB8] rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-[#4E6E58] animate-pulse">
              <CheckCircle2 className="w-4 h-4 text-[#4E6E58]" />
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
                    className="w-11 h-12 text-center text-lg font-mono font-bold bg-[#F6F1E9] border border-[#D9CDB8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8A5A2B]/40 focus:bg-[#FBF8F3] text-[#2B2118] shadow-inner"
                  />
                ))}
              </div>

              <div className="text-xs text-[#7A6A58] flex items-center justify-center gap-1">
                <span>Didn&apos;t receive code?</span>
                {timer > 0 ? (
                  <span className="font-mono font-semibold text-[#2B2118]">Resend in {timer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTimer(45)}
                    className="font-semibold text-[#8A5A2B] hover:text-[#B5651D] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Resend OTP</span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={verifying}
                className="w-full py-2.5 px-4 bg-[#8A5A2B] hover:bg-[#B5651D] text-[#FBF8F3] font-bold rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <span>{verifying ? "Verifying Code..." : "Verify & Launch Session"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="text-center text-xs text-[#7A6A58] pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Encrypted Authentication Gateway
      </footer>
    </div>
  );
}

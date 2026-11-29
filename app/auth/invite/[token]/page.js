"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { GraduationCap, ArrowRight, CheckCircle2, Lock, ShieldCheck, Building2 } from "lucide-react";

function InvitationAcceptContent() {
  const params = useParams();
  const router = useRouter();
  const token = params.token || "INV-SAMPLE";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const handleAccept = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setAccepted(true);
      setTimeout(() => {
        router.push("/teacher");
      }, 1200);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-4">
      <header className="max-w-md mx-auto w-full pt-8 flex items-center justify-between">
        <span className="font-extrabold text-white text-base">ID Cardo</span>
        <span className="text-xs text-slate-400">Staff Onboarding</span>
      </header>

      <main className="max-w-md mx-auto w-full py-8">
        <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-cyan-100 text-cyan-700 rounded-full flex items-center justify-center mx-auto">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">Faculty Invitation Accepted</h1>
            <p className="text-xs text-slate-500">
              You have been invited by <strong className="text-slate-800">Dr. Sunita Rao</strong> to join as class faculty:
            </p>
          </div>

          {/* Invitation Details Card */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Institution:</span>
              <span className="font-bold text-slate-900">Delhi Public School, R.K. Puram</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Faculty Member:</span>
              <span className="font-semibold text-slate-800">Meera Krishnan (Class 6A)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Official Email:</span>
              <span className="font-mono text-slate-700">m.krishnan@dpsrkp.edu.in</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Permissions Scope:</span>
              <span className="font-bold text-cyan-700">Class 6A Roster & Camera Only</span>
            </div>
          </div>

          {accepted ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-emerald-800 animate-pulse">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Invitation accepted! Launching classroom dashboard...</span>
            </div>
          ) : (
            <form onSubmit={handleAccept} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Create Account Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-cyan-500"
                  required
                />
              </div>

              <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-600">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-cyan-600"
                  required
                />
                <span>I agree to institutional data privacy safeguards under DPDP Act 2023.</span>
              </label>

              <button
                type="submit"
                disabled={submitting || !acceptTerms}
                className="w-full py-2.5 px-4 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{submitting ? "Activating Faculty Account..." : "Accept Invitation & Open Dashboard"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="text-center text-xs text-slate-600 pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Faculty Onboarding
      </footer>
    </div>
  );
}

export default function InvitationAcceptPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 flex items-center justify-center text-xs text-slate-400">
          Loading invitation...
        </div>
      }
    >
      <InvitationAcceptContent />
    </React.Suspense>
  );
}

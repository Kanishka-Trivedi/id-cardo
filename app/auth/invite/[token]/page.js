"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  INVITATION_STATUS_LABELS,
  TEACHER_PERMISSION_OPTIONS,
  validateInvitationToken,
  sendInvitationOtp,
  verifyInvitationOtp,
  activateTeacherFromInvitation,
} from "@/services/invitationService";
import {
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  AlertTriangle,
  Smartphone,
  Eye,
  EyeOff,
  Building2,
} from "@/components/ui/icons";

function InvitationAcceptContent() {
  const params = useParams();
  const token = params?.token ? String(params.token) : "";
  const { syncAcceptedTeacherInvitation } = useWorkflow();

  const [checking, setChecking] = useState(true);
  const [validationState, setValidationState] = useState(null);
  const [step, setStep] = useState("otp"); // "otp" | "password" | "activated"
  const [otpInput, setOtpInput] = useState("");
  const [otpSentInfo, setOtpSentInfo] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [activationResult, setActivationResult] = useState(null);

  useEffect(() => {
    const check = validateInvitationToken(token, { markOpened: true });
    setValidationState(check);
    if (check.valid && check.invitation?.otpState?.verified) {
      setStep("password");
    }
    setChecking(false);
  }, [token]);

  const inv = validationState?.invitation;

  const handleRequestOtp = () => {
    setErrorMsg("");
    const res = sendInvitationOtp(token);
    if (!res.ok) {
      setErrorMsg(res.error);
      if (res.error) {
        const refreshed = validateInvitationToken(token, { markOpened: false });
        if (!refreshed.valid) setValidationState(refreshed);
      }
      return;
    }
    setOtpSentInfo(res);
    setValidationState({ valid: true, invitation: res.invitation });
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setErrorMsg("");
    const res = verifyInvitationOtp(token, otpInput);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setValidationState({ valid: true, invitation: res.invitation });
    setStep("password");
  };

  const handleActivate = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    setTimeout(() => {
      const res = activateTeacherFromInvitation({
        token,
        password,
        confirmPassword,
        acceptTerms,
      });
      setSubmitting(false);

      if (!res.ok) {
        setErrorMsg(res.error);
        const recheck = validateInvitationToken(token, { markOpened: false });
        if (!recheck.valid) setValidationState(recheck);
        return;
      }

      syncAcceptedTeacherInvitation(res.invitation);
      setActivationResult(res);
      setStep("activated");
    }, 350);
  };

  const permLabels = (inv?.permissions || []).map(
    (key) => TEACHER_PERMISSION_OPTIONS.find((opt) => opt.key === key)?.label || key
  );

  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col justify-between p-4">
      <header className="max-w-lg mx-auto w-full pt-6 flex items-center justify-between">
        <Link href="/" className="font-semibold text-[var(--text-primary)] text-base tracking-tight">
          ID Cardo
        </Link>
        <span className="text-xs text-[var(--text-muted)]">Private Faculty Onboarding</span>
      </header>

      <main className="max-w-lg mx-auto w-full py-6">
        {checking ? (
          <div className="bg-[var(--bg-card)] rounded-3xl p-8 shadow-xl border border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)]">
            Validating invitation token...
          </div>
        ) : step === "activated" && activationResult ? (
          <div className="bg-[var(--bg-card)] text-[var(--text-primary)] rounded-3xl p-6 sm:p-8 shadow-xl border border-[var(--border-subtle)] space-y-6 text-center">
            <div className="w-14 h-14 bg-[var(--bg-secondary)] text-emerald-700 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-[var(--border-subtle)]">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-lg font-bold text-[var(--text-primary)]">Teacher Account Activated</h1>
              <p className="text-xs text-[var(--text-muted)]">
                {activationResult.linkedExisting
                  ? "Your existing teacher profile was securely linked to this school invitation."
                  : "Your account is active and your invitation has been marked Accepted."}
              </p>
            </div>

            <div className="p-4 bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border-subtle)] space-y-2 text-xs text-left">
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Assigned School:</span>
                <span className="font-bold text-[var(--text-primary)] text-right">
                  {activationResult.invitation.schoolName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Sign-In Identifier:</span>
                <span className="font-medium tabular-nums text-[var(--text-primary)] text-right">
                  {activationResult.account.email || activationResult.account.phone}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Assigned Classes:</span>
                <span className="font-semibold text-[var(--text-primary)] text-right">
                  {(activationResult.invitation.assignedClasses || [])
                    .map((c) => c.label || c.grade || c.id)
                    .join(", ")}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Invitation Status:</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                  {INVITATION_STATUS_LABELS[activationResult.invitation.status]}
                </span>
              </div>
            </div>

            <Link
              href="/#signin"
              className="w-full py-2.5 px-4 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-medium rounded-lg shadow-2xs transition-colors text-xs inline-flex items-center justify-center gap-2"
            >
              <span>Continue to Sign In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : !validationState?.valid ? (
          <div
            role="alert"
            className="bg-[var(--bg-card)] text-[var(--text-primary)] rounded-3xl p-6 sm:p-8 shadow-xl border border-red-200 dark:border-red-500/30 space-y-5 text-center"
          >
            <div className="w-12 h-12 bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-400 rounded-full flex items-center justify-center mx-auto border border-red-200 dark:border-red-500/30">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-bold text-[var(--text-primary)]">
                {validationState?.reason === "revoked"
                  ? "Invitation Revoked"
                  : validationState?.reason === "expired"
                  ? "Invitation Expired"
                  : validationState?.reason === "accepted"
                  ? "Invitation Already Accepted"
                  : "Invalid Invitation Link"}
              </h1>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">{validationState?.error}</p>
            </div>

            {inv && (
              <div className="p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-xs space-y-1 text-left">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">School:</span>
                  <span className="font-semibold text-[var(--text-primary)]">{inv.schoolName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Status:</span>
                  <span className="font-bold text-red-700 dark:text-red-400">
                    {INVITATION_STATUS_LABELS[inv.status] || inv.status}
                  </span>
                </div>
              </div>
            )}

            <Link
              href="/#signin"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-bold rounded-xl text-xs transition-colors"
            >
              <span>Go to Sign In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="bg-[var(--bg-card)] text-[var(--text-primary)] rounded-3xl p-6 sm:p-8 shadow-xl border border-[var(--border-subtle)] space-y-5">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-[var(--bg-secondary)] text-[var(--text-primary)] rounded-full flex items-center justify-center mx-auto border border-[var(--border-subtle)]">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h1 className="text-lg font-bold text-[var(--text-primary)]">Teacher Account Activation</h1>
              <p className="text-xs text-[var(--text-muted)]">
                Private invitation issued by <strong className="text-[var(--text-primary)]">{inv.invitedByName}</strong>
              </p>
            </div>

            {/* Locked Institutional Details (read-only) */}
            <div className="p-4 bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border-subtle)] space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--border-subtle)]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  School-Assigned Details (Locked)
                </span>
                <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                  {INVITATION_STATUS_LABELS[inv.status] || inv.status}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Assigned School:</span>
                <span className="font-bold text-[var(--text-primary)] text-right flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-[var(--text-primary)]" />
                  {inv.schoolName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Account Role:</span>
                <span className="font-bold text-[var(--text-primary)]">Teacher ({inv.designation || "Class Teacher"})</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Faculty Member:</span>
                <span className="font-semibold text-[var(--text-primary)]">{inv.fullName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Verified Mobile:</span>
                <span className="font-semibold tabular-nums text-[var(--text-primary)]">{inv.phone}</span>
              </div>
              {inv.email && (
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Email:</span>
                  <span className="text-[var(--text-muted)]">{inv.email}</span>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Assigned Classes:</span>
                <span className="font-bold text-[var(--text-primary)] text-right">
                  {(inv.assignedClasses || []).map((c) => c.label || c.grade || c.id).join(", ")}
                </span>
              </div>
              <div className="pt-1 border-t border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)] block mb-1">Granted Permissions:</span>
                <div className="flex flex-wrap gap-1">
                  {permLabels.map((lbl) => (
                    <span
                      key={lbl}
                      className="text-[10px] font-semibold bg-[var(--bg-card)] border border-[var(--border-subtle)] px-2 py-0.5 rounded text-[var(--text-primary)]"
                    >
                      {lbl}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-400"
              >
                {errorMsg}
              </div>
            )}

            {/* Step 1: Phone OTP Verification */}
            {step === "otp" && (
              <form key="inv-otp" onSubmit={handleVerifyOtp} className="space-y-4 text-xs id-step-enter">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-[var(--text-primary)]" />
                    Step 1 of 2: Verify Phone via OTP
                  </span>
                  <button
                    type="button"
                    onClick={handleRequestOtp}
                    className="px-3 py-1.5 rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] font-semibold transition-colors cursor-pointer"
                  >
                    {otpSentInfo ? "Resend OTP" : "Send Verification OTP"}
                  </button>
                </div>

                {otpSentInfo && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-[11px] space-y-1">
                    <div className="font-bold">Development Mock OTP Notice (Not real SMS/WhatsApp)</div>
                    <div>
                      Test OTP for <strong>{inv.phone}</strong>:{" "}
                      <span className="font-semibold tabular-nums text-sm text-[var(--text-primary)]" data-testid="mock-otp-code">
                        {otpSentInfo.devMockOtp}
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="invite-otp" className="block font-semibold text-[var(--text-primary)] mb-1">
                    Enter 6-Digit OTP
                  </label>
                  <input
                    id="invite-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="w-full p-2.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg tabular-nums tracking-widest text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-medium rounded-lg shadow-2xs transition-colors text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Verify Phone & Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}

            {/* Step 2: Create Password & Accept Policy */}
            {step === "password" && (
              <form key="inv-password" onSubmit={handleActivate} className="space-y-4 text-xs id-step-enter">
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 dark:text-emerald-400 flex items-center gap-2 font-semibold">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Phone number {inv.phone} verified. Step 2 of 2: Set your password.</span>
                </div>

                <div>
                  <label htmlFor="invite-password" className="block font-semibold text-[var(--text-primary)] mb-1">
                    Create Account Password (min 8 characters)
                  </label>
                  <div className="relative">
                    <input
                      id="invite-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      className="w-full p-2.5 pr-9 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="invite-confirm-password" className="block font-semibold text-[var(--text-primary)] mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      id="invite-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full p-2.5 pr-9 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((p) => !p)}
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      className="absolute right-2.5 top-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-start gap-2 cursor-pointer text-[11px] text-[var(--text-muted)]">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="mt-0.5 rounded border-[var(--border-subtle)] accent-[#18181B] dark:accent-[#F4F4F5]"
                  />
                  <span>
                    I accept the ID Cardo Terms of Service and institutional DPDP Act 2023 student data safeguards.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-medium rounded-lg shadow-2xs transition-colors text-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <span>{submitting ? "Activating Account..." : "Activate Teacher Account"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        )}
      </main>

      <footer className="text-center text-xs text-[var(--text-muted)] pb-4">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Faculty Onboarding
      </footer>
    </div>
  );
}

export default function InvitationAcceptPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] flex items-center justify-center text-xs text-[var(--text-muted)]">
          Loading invitation...
        </div>
      }
    >
      <InvitationAcceptContent />
    </React.Suspense>
  );
}

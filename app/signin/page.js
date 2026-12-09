"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "@/components/ui/icons";
import { useWorkflow } from "@/context/WorkflowContext";
import { authenticateUser } from "@/services/authService";
import { getAllInvitations } from "@/services/invitationService";
import SignInAnimation from "@/components/auth/SignInAnimation";

export default function SignInPage() {
  const router = useRouter();
  const { workflowState, activateSchoolByEmail } = useWorkflow();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    setAuthError("");

    const result = authenticateUser({
      identifier,
      password,
      registeredAccounts: workflowState?.registeredAccounts || [],
      invitations: getAllInvitations(),
    });

    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    if ((result.user?.role === "school" || result.user?.schoolId === "SCH-000101") && result.user?.email) {
      activateSchoolByEmail(result.user.email);
    }

    setSubmitting(true);
    setTimeout(() => {
      router.push(result.redirectTo);
    }, 300);
  };

  return (
    <div
      className="min-h-screen lg:h-screen lg:overflow-hidden w-full flex flex-col lg:flex-row overflow-x-hidden selection:bg-white selection:text-[#0B1222]"
      style={{ backgroundColor: "#0B1222", color: "#F8FAFC", colorScheme: "dark" }}
    >
      {/* Left Column — Editorial Sign-In Form */}
      <main className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-10 md:px-14 lg:px-12 xl:px-20 py-10 sm:py-12 shrink-0">
        <div className="w-full max-w-[408px] mx-auto">
          {/* ID Cardo Brand Logo */}
          <Link href="/" className="inline-flex items-center focus:outline-none">
            <img
              src="/brand/iCardo Logo Dark.svg"
              alt="ID Cardo"
              className="h-[26px] w-auto object-contain"
              style={{ filter: "none" }}
            />
          </Link>

          {/* Editorial Serif Heading */}
          <h1 className="mt-8 sm:mt-10 font-['Boska',Georgia,serif] font-normal text-[34px] sm:text-[42px] xl:text-[44px] leading-[1.08] tracking-[-0.02em] text-[#F8FAFC]">
            <span className="whitespace-nowrap">Sign in to your</span>
            <br />
            workspace
          </h1>

          {/* Supporting Copy */}
          <p className="mt-3.5 text-[15.5px] sm:text-[16px] leading-[1.55] text-[#94A3B8] max-w-[376px]">
            Use your registered email or mobile number and password to access your ID Cardo workspace.
          </p>

          {/* Credentials Form */}
          <form onSubmit={handleSubmit} noValidate className="mt-7 sm:mt-8 space-y-5">
            <div>
              <label
                htmlFor="signin-identifier"
                className="block text-[13px] font-medium text-[#E2E8F0] mb-2"
              >
                Email or mobile number
              </label>
              <input
                id="signin-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (authError) setAuthError("");
                }}
                placeholder="name@school.edu.in or +91 98104 77210"
                className="w-full h-[52px] px-5 rounded-full text-[14px] text-[#F8FAFC] placeholder:text-[#64748B] border focus:outline-none transition-colors"
                style={{
                  backgroundColor: "#121B2F",
                  borderColor: "#23304C",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.backgroundColor = "#162139";
                  e.currentTarget.style.borderColor = "#64748B";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.backgroundColor = "#121B2F";
                  e.currentTarget.style.borderColor = "#23304C";
                }}
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="signin-password"
                  className="text-[13px] font-medium text-[#E2E8F0]"
                >
                  Password
                </label>
                <Link
                  href="/auth/reset-password"
                  className="text-[13px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] hover:underline underline-offset-4 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="signin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (authError) setAuthError("");
                  }}
                  placeholder="Enter your password"
                  className="w-full h-[52px] pl-5 pr-12 rounded-full text-[14px] text-[#F8FAFC] placeholder:text-[#64748B] border focus:outline-none transition-colors"
                  style={{
                    backgroundColor: "#121B2F",
                    borderColor: "#23304C",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.backgroundColor = "#162139";
                    e.currentTarget.style.borderColor = "#64748B";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.backgroundColor = "#121B2F";
                    e.currentTarget.style.borderColor = "#23304C";
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-2xl border px-4 py-3 text-[13px] font-medium"
                style={{
                  backgroundColor: "rgba(220, 38, 38, 0.14)",
                  borderColor: "rgba(248, 113, 113, 0.35)",
                  color: "#FCA5A5",
                }}
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-[50px] px-6 rounded-full text-[14px] font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer bg-[#F8FAFC] hover:bg-[#FFFFFF] active:bg-[#E2E8F0] text-[#0B1222]"
            >
              <span>{submitting ? "Signing in..." : "Sign in"}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </form>

          {/* Bottom Registration Link & Copyright */}
          <div className="mt-7 text-center space-y-4">
            <p className="text-[13px] text-[#94A3B8]">
              New to ID Cardo?{" "}
              <Link
                href="/register/school"
                className="text-[#F8FAFC] font-medium underline underline-offset-4 decoration-white/35 hover:decoration-white transition-colors"
              >
                Register your school
              </Link>
            </p>
            <p className="text-[12px] text-[#64748B]">© 2026 ID Cardo</p>
          </div>
        </div>
      </main>

      {/* Right Column — Solid Opaque Cream Drifting Grid Animation Panel */}
      <section
        className="w-full lg:w-1/2 p-4 pt-2 sm:p-6 sm:pt-2 lg:p-5 xl:p-6 flex items-stretch"
        aria-label="ID Cardo visual backdrop"
      >
        <SignInAnimation className="w-full h-[260px] sm:h-[340px] lg:h-full !border-white/10" />
      </section>
    </div>
  );
}

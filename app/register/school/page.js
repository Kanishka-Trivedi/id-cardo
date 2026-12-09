"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useWorkflow } from "@/context/WorkflowContext";
import SignInAnimation from "@/components/auth/SignInAnimation";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  UploadCloud,
  FileText,
  Eye,
  EyeOff,
  AlertCircle,
  ChevronDown,
} from "@/components/ui/icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STEPS = [
  {
    id: 1,
    heading: "Register your institution",
    subtitle: "Enter your school identity, UDISE code, and campus location to begin verification.",
  },
  {
    id: 2,
    heading: "Principal & contacts",
    subtitle: "Set up administrator details and sign-in credentials for your ID Cardo workspace.",
  },
  {
    id: 3,
    heading: "Affiliation & documents",
    subtitle: "Attach your board affiliation certificate and official crest for 24-hour verification.",
  },
];

export default function SchoolRegistrationPage() {
  const { switchScenario, submitVerificationForAdmin, registerUserAccount } = useWorkflow();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState({
    schoolName: "",
    udiseNumber: "",
    board: "CBSE",
    address: "",
    pinCode: "",
    principalName: "",
    email: "",
    phone: "",
    designation: "Principal",
    password: "",
  });
  const [affiliationFileName, setAffiliationFileName] = useState("CBSE_Affiliation_2026.pdf (1.8 MB attached)");
  const [crestFileName, setCrestFileName] = useState("BBPS_Official_Crest.png (Attached)");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentStepMeta = STEPS[step - 1] || STEPS[0];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errorMsg) setErrorMsg("");
  };

  const handleFileChange = (setter) => (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setter(`${file.name} (${sizeMb} MB attached)`);
    }
  };

  const validateCurrentStep = () => {
    if (step === 1) {
      if (!formData.schoolName.trim()) return "Full school name is required.";
      if (!formData.udiseNumber.trim()) return "11-digit UDISE code is required.";
      if (!formData.address.trim()) return "Campus address is required.";
      if (!/^\d{6}$/.test(formData.pinCode.trim())) return "Please enter a valid 6-digit postal PIN code.";
    }
    if (step === 2) {
      if (!formData.principalName.trim()) return "Principal / Administrator name is required.";
      if (!EMAIL_RE.test(formData.email.trim())) return "Please enter a valid official institutional email.";
      if (formData.phone.replace(/\D/g, "").length < 10) return "Please enter a valid 10-digit mobile / WhatsApp number.";
      if (formData.password.length < 8) return "Login password must be at least 8 characters long.";
    }
    return "";
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const validationError = validateCurrentStep();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }
    setErrorMsg("");
    if (step < 3) {
      setStep(step + 1);
    } else {
      setIsSubmitting(true);
      setTimeout(async () => {
        if (formData.email && formData.password) {
          registerUserAccount({
            role: "school",
            email: formData.email,
            password: formData.password,
            name: formData.principalName,
            schoolName: formData.schoolName,
          });
        }
        switchScenario("new_school");
        await submitVerificationForAdmin({
          schoolName: formData.schoolName,
          udise: formData.udiseNumber,
          board: formData.board,
          address: formData.address,
          pincode: formData.pinCode,
          city: "New Delhi",
          district: "Central Delhi",
          state: "Delhi",
          principalName: formData.principalName,
          principalEmail: formData.email,
          principalPhone: formData.phone,
          termsAccepted: true,
          verificationDocName: affiliationFileName.split(" (")[0] || "Registration_UDISE_Document.pdf",
        });
        setIsSubmitting(false);
        setIsCompleted(true);
      }, 600);
    }
  };

  const darkInputClass =
    "w-full h-[46px] px-4 rounded-full text-[13.5px] text-[#F8FAFC] placeholder:text-[#64748B] border focus:outline-none transition-colors";

  const darkInputStyle = {
    backgroundColor: "#121B2F",
    borderColor: "#23304C",
  };

  const handleFocus = (e) => {
    e.currentTarget.style.backgroundColor = "#162139";
    e.currentTarget.style.borderColor = "#64748B";
  };

  const handleBlur = (e) => {
    e.currentTarget.style.backgroundColor = "#121B2F";
    e.currentTarget.style.borderColor = "#23304C";
  };

  return (
    <div
      className="min-h-screen lg:h-screen lg:overflow-hidden w-full flex flex-col lg:flex-row overflow-x-hidden selection:bg-white selection:text-[#0B1222]"
      style={{ backgroundColor: "#0B1222", color: "#F8FAFC", colorScheme: "dark" }}
    >
      {/* Left Column — Exact same alignment, proportions & typography scale as /signin */}
      <main className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-10 md:px-14 lg:px-12 xl:px-20 py-8 lg:py-0 shrink-0">
        <div className="w-full max-w-[408px] mx-auto">
          {/* ID Cardo Brand Logo */}
          <div>
            <Link href="/" className="inline-flex items-center focus:outline-none">
              <img
                src="/brand/iCardo Logo Dark.svg"
                alt="ID Cardo"
                className="h-[26px] w-auto object-contain"
                style={{ filter: "none" }}
              />
            </Link>
          </div>

          {!isCompleted ? (
            <div className="mt-5 sm:mt-6">
              {/* Segmented 3-Step Progress Indicator */}
              <div className="space-y-2">
                <div className="text-[12px]">
                  <span className="font-medium text-[#F8FAFC]">Step {step} of 3</span>
                </div>
                <div
                  className="grid grid-cols-3 gap-2"
                  role="progressbar"
                  aria-valuenow={step}
                  aria-valuemin={1}
                  aria-valuemax={3}
                  aria-label="Registration progress"
                >
                  {STEPS.map((item) => {
                    const isCurrent = item.id === step;
                    const isDone = item.id < step;
                    return (
                      <div
                        key={item.id}
                        className="h-1 rounded-full transition-colors duration-200"
                        style={{
                          backgroundColor: isCurrent
                            ? "#F8FAFC"
                            : isDone
                              ? "#64748B"
                              : "#23304C",
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Heading */}
              <h1 className="mt-5 font-sans font-semibold text-[25px] sm:text-[31px] xl:text-[33px] leading-[1.15] tracking-[-0.025em] text-[#F8FAFC] whitespace-nowrap">
                {currentStepMeta.heading}
              </h1>

              {/* Supporting Copy — Exact same font size as /signin */}
              <p className="mt-2.5 text-[15px] sm:text-[15.5px] leading-[1.45] text-[#94A3B8] max-w-[388px]">
                {currentStepMeta.subtitle}
              </p>

              {/* Multi-Step Form */}
              <form onSubmit={handleNext} noValidate className="mt-5 space-y-3.5">
                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-2xl border px-4 py-2.5 text-[12.5px] font-medium flex items-center gap-2"
                    style={{
                      backgroundColor: "rgba(220, 38, 38, 0.14)",
                      borderColor: "rgba(248, 113, 113, 0.35)",
                      color: "#FCA5A5",
                    }}
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* STEP 1: Institution Identity */}
                {step === 1 && (
                  <div key="step-1" className="space-y-3.5 id-step-enter">
                    <div>
                      <label htmlFor="schoolName" className="block text-[13px] font-medium text-[#E2E8F0] mb-1.5">
                        Full school name
                      </label>
                      <input
                        id="schoolName"
                        type="text"
                        name="schoolName"
                        value={formData.schoolName}
                        onChange={handleChange}
                        placeholder="e.g. Delhi Public School, R.K. Puram"
                        className={darkInputClass}
                        style={darkInputStyle}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="udiseNumber" className="block text-[13px] font-medium text-[#E2E8F0] mb-1.5">
                          11-digit UDISE code
                        </label>
                        <input
                          id="udiseNumber"
                          type="text"
                          name="udiseNumber"
                          value={formData.udiseNumber}
                          onChange={handleChange}
                          placeholder="07070108201"
                          className={`${darkInputClass} tabular-nums`}
                          style={darkInputStyle}
                          onFocus={handleFocus}
                          onBlur={handleBlur}
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="board" className="block text-[13px] font-medium text-[#E2E8F0] mb-1.5">
                          Board affiliation
                        </label>
                        <div className="relative">
                          <select
                            id="board"
                            name="board"
                            value={formData.board}
                            onChange={handleChange}
                            className={`${darkInputClass} appearance-none pr-9 cursor-pointer`}
                            style={darkInputStyle}
                            onFocus={handleFocus}
                            onBlur={handleBlur}
                          >
                            <option value="CBSE" style={{ backgroundColor: "#121B2F", color: "#F8FAFC" }}>CBSE (Central Board)</option>
                            <option value="ICSE" style={{ backgroundColor: "#121B2F", color: "#F8FAFC" }}>ICSE / ISC</option>
                            <option value="State Board" style={{ backgroundColor: "#121B2F", color: "#F8FAFC" }}>State Secondary Board</option>
                            <option value="IB" style={{ backgroundColor: "#121B2F", color: "#F8FAFC" }}>International Baccalaureate</option>
                          </select>
                          <ChevronDown className="w-4 h-4 text-[#94A3B8] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label htmlFor="address" className="block text-[13px] font-medium text-[#E2E8F0] mb-1.5">
                          Campus address
                        </label>
                        <input
                          id="address"
                          type="text"
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          placeholder="Sector 12, R.K. Puram, New Delhi"
                          className={darkInputClass}
                          style={darkInputStyle}
                          onFocus={handleFocus}
                          onBlur={handleBlur}
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="pinCode" className="block text-[13px] font-medium text-[#E2E8F0] mb-1.5">
                          Postal PIN
                        </label>
                        <input
                          id="pinCode"
                          type="text"
                          name="pinCode"
                          value={formData.pinCode}
                          onChange={handleChange}
                          placeholder="110022"
                          className={`${darkInputClass} tabular-nums`}
                          style={darkInputStyle}
                          onFocus={handleFocus}
                          onBlur={handleBlur}
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: Principal & Official Contacts */}
                {step === 2 && (
                  <div key="step-2" className="space-y-3.5 id-step-enter">
                    <div>
                      <label htmlFor="principalName" className="block text-[13px] font-medium text-[#E2E8F0] mb-1.5">
                        Head of institution / Principal name
                      </label>
                      <input
                        id="principalName"
                        type="text"
                        name="principalName"
                        value={formData.principalName}
                        onChange={handleChange}
                        placeholder="Dr. Sunita Rao"
                        className={darkInputClass}
                        style={darkInputStyle}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="email" className="block text-[13px] font-medium text-[#E2E8F0] mb-1.5">
                          Official institutional email
                        </label>
                        <input
                          id="email"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="principal@school.edu.in"
                          className={darkInputClass}
                          style={darkInputStyle}
                          onFocus={handleFocus}
                          onBlur={handleBlur}
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="phone" className="block text-[13px] font-medium text-[#E2E8F0] mb-1.5">
                          Direct mobile / WhatsApp
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+91 98104 77210"
                          className={darkInputClass}
                          style={darkInputStyle}
                          onFocus={handleFocus}
                          onBlur={handleBlur}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="password" className="block text-[13px] font-medium text-[#E2E8F0] mb-1.5">
                        Create login password (min 8 chars)
                      </label>
                      <div className="relative">
                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          name="password"
                          minLength={8}
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Minimum 8 characters"
                          className={`${darkInputClass} pr-11`}
                          style={darkInputStyle}
                          onFocus={handleFocus}
                          onBlur={handleBlur}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                          ) : (
                            <Eye className="w-4 h-4" strokeWidth={1.75} />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-[12px] text-[#94A3B8] leading-snug">
                      <span className="text-[#E2E8F0] font-medium">Two-Factor Authentication:</span>{" "}
                      Official credentials and sign-off OTP tokens will be sent to this email and phone.
                    </p>
                  </div>
                )}

                {/* STEP 3: Affiliation & Identity Documents */}
                {step === 3 && (
                  <div key="step-3" className="space-y-3 id-step-enter">
                    <label
                      className="block rounded-2xl border border-dashed p-3.5 transition-colors cursor-pointer"
                      style={{ backgroundColor: "#121B2F", borderColor: "#2C3B5B" }}
                    >
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange(setAffiliationFileName)}
                        className="sr-only"
                      />
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#1A2640] border border-[#2C3B5B] flex items-center justify-center shrink-0">
                          <UploadCloud className="w-4 h-4 text-[#93C5FD]" strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-medium text-[#F8FAFC]">
                            Upload Board Affiliation Certificate (PDF)
                          </div>
                          <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                            Official recognition order showing school name and affiliation number
                          </p>
                          <div className="mt-1.5 inline-flex items-center text-[11px] font-medium text-[#86EFAC] bg-[#142D24] border border-[#244E3D] px-2.5 py-0.5 rounded-full">
                            {affiliationFileName}
                          </div>
                        </div>
                      </div>
                    </label>

                    <label
                      className="block rounded-2xl border border-dashed p-3.5 transition-colors cursor-pointer"
                      style={{ backgroundColor: "#121B2F", borderColor: "#2C3B5B" }}
                    >
                      <input
                        type="file"
                        accept="image/png,image/svg+xml"
                        onChange={handleFileChange(setCrestFileName)}
                        className="sr-only"
                      />
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#1A2640] border border-[#2C3B5B] flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4 text-[#FCD34D]" strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-medium text-[#F8FAFC]">
                            Upload School Crest / Emblem Vector (PNG/SVG)
                          </div>
                          <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                            High-resolution logo for ID card printing (min 300 DPI)
                          </p>
                          <div className="mt-1.5 inline-flex items-center text-[11px] font-medium text-[#86EFAC] bg-[#142D24] border border-[#244E3D] px-2.5 py-0.5 rounded-full">
                            {crestFileName}
                          </div>
                        </div>
                      </div>
                    </label>
                  </div>
                )}

                {/* Navigation Actions — Exact /signin pill button aesthetic */}
                <div className="pt-1.5 flex items-center justify-between gap-3">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg("");
                        setStep(step - 1);
                      }}
                      className="h-[48px] px-5 rounded-full border border-[#23304C] bg-[#121B2F] hover:bg-[#192540] text-[14px] font-medium text-[#E2E8F0] inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
                      <span>Back</span>
                    </button>
                  ) : null}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`h-[48px] px-6 rounded-full text-[14px] font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer bg-[#F8FAFC] hover:bg-[#FFFFFF] active:bg-[#E2E8F0] text-[#0B1222] ${
                      step > 1 ? "flex-1" : "w-full"
                    }`}
                  >
                    <span>
                      {step === 3
                        ? isSubmitting
                          ? "Submitting..."
                          : "Submit for verification"
                        : "Continue"}
                    </span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>
              </form>

              {/* Bottom Link & Copyright — Matches /signin bottom section */}
              <div className="mt-5 text-center space-y-2.5">
                <p className="text-[13px] text-[#94A3B8]">
                  Already registered?{" "}
                  <Link
                    href="/signin"
                    className="text-[#F8FAFC] font-medium underline underline-offset-4 decoration-white/35 hover:decoration-white transition-colors"
                  >
                    Sign in to your workspace
                  </Link>
                </p>
                <p className="text-[12px] text-[#64748B]">© 2026 ID Cardo</p>
              </div>
            </div>
          ) : (
            /* Confirmation Success Screen */
            <div className="mt-6 space-y-5">
              <div className="w-11 h-11 rounded-2xl bg-[#142D24] border border-[#244E3D] text-[#86EFAC] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" strokeWidth={1.75} />
              </div>

              <div>
                <h1 className="font-sans font-semibold text-[25px] sm:text-[31px] xl:text-[33px] leading-[1.15] tracking-[-0.025em] text-[#F8FAFC] whitespace-nowrap">
                  Registration submitted
                </h1>
                <p className="mt-2.5 text-[14px] text-[#94A3B8]">
                  Application Ref:{" "}
                  <span className="font-medium tabular-nums text-[#F8FAFC]">APP-2026-BBPS08</span>
                </p>
              </div>

              <div
                className="rounded-2xl border p-4 space-y-2 text-[13px]"
                style={{ backgroundColor: "#121B2F", borderColor: "#23304C" }}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#94A3B8]">Institution</span>
                  <span className="font-medium text-[#F8FAFC] text-right">{formData.schoolName}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#94A3B8]">UDISE Code</span>
                  <span className="tabular-nums text-[#F8FAFC]">{formData.udiseNumber}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#94A3B8]">Allocated Territory</span>
                  <span className="font-medium text-[#86EFAC]">Central Delhi PIN 110060</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#94A3B8]">Status</span>
                  <span className="text-[12px] font-medium text-[#FCD34D] bg-[#2C2415] border border-[#4D3D1E] px-2.5 py-0.5 rounded-full">
                    Queued in Admin Verification
                  </span>
                </div>
              </div>

              <p className="text-[13.5px] leading-relaxed text-[#94A3B8]">
                Our headquarters operations team will cross-verify your UDISE documents against national registries within 24 hours.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <Link
                  href="/school/onboarding"
                  className="w-full sm:flex-1 h-[48px] px-5 rounded-full bg-[#F8FAFC] hover:bg-[#FFFFFF] text-[#0B1222] text-[13.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>Start School Guided Setup</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/signin"
                  className="w-full sm:w-auto h-[48px] px-5 rounded-full border border-[#23304C] bg-[#121B2F] hover:bg-[#192540] text-[13.5px] font-medium text-[#E2E8F0] inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  Sign In with Created Password
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Right Column — Exact same alignment, proportions & solid cream animation panel as /signin */}
      <section
        className="w-full lg:w-1/2 p-4 pt-2 sm:p-6 sm:pt-2 lg:p-5 xl:p-6 flex items-stretch"
        aria-label="ID Cardo visual backdrop"
      >
        <SignInAnimation className="w-full h-[260px] sm:h-[340px] lg:h-full !border-white/10" />
      </section>
    </div>
  );
}

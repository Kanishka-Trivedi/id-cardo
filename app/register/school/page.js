"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Building2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  UploadCloud,
  FileText,
  ShieldCheck,
  Lock,
  Phone,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";

export default function SchoolRegistrationPage() {
  const router = useRouter();
  const { switchScenario, submitVerificationForAdmin, registerUserAccount } = useWorkflow();
  const [step, setStep] = useState(1);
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = (e) => {
    e.preventDefault();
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
          verificationDocName: "Registration_UDISE_Document.pdf",
        });
        setIsSubmitting(false);
        setIsCompleted(true);
      }, 600);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center font-bold text-white text-sm">
              IC
            </div>
            <span className="font-extrabold text-white text-base">ID Cardo</span>
            <span className="text-xs text-slate-400">| School Onboarding</span>
          </Link>

          <Link href="/" className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
            <span>Back to Portal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Main Registration Wizard (PUB-02) */}
      <main className="max-w-2xl mx-auto px-4 py-8 flex-1 w-full">
        {!isCompleted ? (
          <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
            {/* Step Indicators */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase text-amber-600 tracking-wider">Step {step} of 3</span>
                <h1 className="text-base font-bold text-slate-900">
                  {step === 1 && "Institution Details & UDISE"}
                  {step === 2 && "Principal & Official Contacts"}
                  {step === 3 && "Affiliation & Identity Documents"}
                </h1>
              </div>

              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${s === step
                      ? "bg-amber-600 text-white"
                      : s < step
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-400"
                      }`}
                  >
                    {s < step ? "✓" : s}
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleNext} className="space-y-4 text-xs">
              {/* STEP 1: School Identity */}
              {step === 1 && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Full School Name</label>
                    <input
                      type="text"
                      name="schoolName"
                      value={formData.schoolName}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-1 focus:ring-amber-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">11-Digit UDISE Code</label>
                      <input
                        type="text"
                        name="udiseNumber"
                        value={formData.udiseNumber}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-mono font-bold focus:ring-1 focus:ring-amber-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Board Affiliation</label>
                      <select
                        name="board"
                        value={formData.board}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-amber-500"
                      >
                        <option value="CBSE">CBSE (Central Board)</option>
                        <option value="ICSE">ICSE / ISC</option>
                        <option value="State Board">State Secondary Board</option>
                        <option value="IB">International Baccalaureate</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">Campus Address</label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-amber-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Postal PIN Code</label>
                      <input
                        type="text"
                        name="pinCode"
                        value={formData.pinCode}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-mono font-bold focus:ring-1 focus:ring-amber-500"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Principal / Admin Contacts */}
              {step === 2 && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Head of Institution / Principal Name</label>
                    <input
                      type="text"
                      name="principalName"
                      value={formData.principalName}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-1 focus:ring-amber-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Official Institutional Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-mono focus:ring-1 focus:ring-amber-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Direct Mobile / WhatsApp</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-mono focus:ring-1 focus:ring-amber-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Create Login Password (min 8 chars)</label>
                    <input
                      type="password"
                      name="password"
                      minLength={8}
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-mono focus:ring-1 focus:ring-amber-500"
                      required
                    />
                  </div>

                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-[11px] leading-relaxed">
                    <span className="font-semibold">Two-Factor Authentication:</span> Official credentials and digital sign-off OTP tokens will be delivered to this verified email and mobile phone.
                  </div>
                </div>
              )}

              {/* STEP 3: Document Verification Upload */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="p-4 border-2 border-dashed border-slate-300 rounded-2xl text-center space-y-2 hover:border-amber-500 transition-colors bg-slate-50/50">
                    <UploadCloud className="w-8 h-8 text-amber-600 mx-auto" />
                    <div className="font-bold text-slate-800 text-xs">Upload Board Affiliation Certificate (PDF)</div>
                    <p className="text-[10px] text-slate-500">Official recognition order showing school name and affiliation number</p>
                    <span className="inline-block text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                      CBSE_Affiliation_2026.pdf (1.8 MB attached)
                    </span>
                  </div>

                  <div className="p-4 border-2 border-dashed border-slate-300 rounded-2xl text-center space-y-2 hover:border-amber-500 transition-colors bg-slate-50/50">
                    <FileText className="w-8 h-8 text-indigo-600 mx-auto" />
                    <div className="font-bold text-slate-800 text-xs">Upload School Crest / Emblem Vector (PNG/SVG)</div>
                    <p className="text-[10px] text-slate-500">High-resolution logo for ID card printing (min 300 DPI)</p>
                    <span className="inline-block text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                      BBPS_Official_Crest.png (Attached)
                    </span>
                  </div>
                </div>
              )}

              {/* Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                ) : <div />}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-sm transition-all"
                >
                  <span>{step === 3 ? (isSubmitting ? "Submitting Registration..." : "Submit for Verification") : "Continue"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Confirmation Success Screen */
          <div className="bg-white text-slate-900 rounded-3xl p-8 shadow-2xl border border-slate-200 text-center space-y-5">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">Registration Successfully Submitted!</h2>
              <p className="text-xs text-slate-500">
                Application Ref: <span className="font-mono font-bold text-slate-800">APP-2026-BBPS08</span>
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-left text-xs space-y-2 max-w-md mx-auto">
              <div className="flex justify-between">
                <span className="text-slate-500">Institution:</span>
                <span className="font-bold text-slate-800">{formData.schoolName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">UDISE Code:</span>
                <span className="font-mono text-slate-800">{formData.udiseNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Allocated Territory:</span>
                <span className="font-semibold text-emerald-700">Central Delhi PIN 110060</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Queued in Admin Verification
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Our headquarters operations team will cross-verify your UDISE documents against national registries within 24 hours. Once verified, access credentials will be activated.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/school/onboarding"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm"
              >
                Start School Guided Setup
              </Link>
              <Link
                href="/admin/schools"
                className="px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-sm"
              >
                Approve in Admin Queue
              </Link>
              <Link
                href="/#signin"
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50"
              >
                Sign In with Created Password
              </Link>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-600 border-t border-slate-900">
        © 2026-27 ID Cardo Technologies Pvt Ltd • Institutional Enrollment Portal
      </footer>
    </div>
  );
}

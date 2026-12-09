"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Lock,
  Globe,
  HeartHandshake,
  User,
  Phone,
  Droplet,
  Send,
} from "@/components/ui/icons";

function ParentConsentContent() {
  const params = useParams();
  const token = params.token || "DEMO-PARENT-TOKEN";

  const [lang, setLang] = useState("en"); // en or hi
  const [consentGranted, setConsentGranted] = useState(false);
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [correctionNote, setCorrectionNote] = useState("");
  const [correctionSubmitted, setCorrectionSubmitted] = useState(false);

  const student = {
    name: "Aarav Sharma",
    nameHi: "आरव शर्मा",
    school: "Delhi Public School, R.K. Puram",
    schoolHi: "दिल्ली पब्लिक स्कूल, आर.के. पुरम",
    classGrade: "Class 6 - Section A",
    classGradeHi: "कक्षा 6 - वर्ग ए",
    admissionNo: "ICR-2026-9041",
    bloodGroup: "O+",
    dob: "12 May 2014",
    dobHi: "12 मई 2014",
    emergencyContact: "+91 98110 11223",
    guardianName: "Sunil Sharma (Father)",
    guardianNameHi: "सुनील शर्मा (पिता)",
    photoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=300&h=400&fit=crop",
  };

  const handleGrantConsent = () => {
    setConsentGranted(true);
  };

  const handleCorrectionSubmit = (e) => {
    e.preventDefault();
    setCorrectionSubmitted(true);
    setTimeout(() => {
      setShowCorrectionModal(false);
      setCorrectionSubmitted(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col justify-between selection:bg-[#2563EB] selection:text-white">
      {/* Top Mobile Bar with Language Switcher */}
      <header className="bg-[var(--bg-card)] border-b border-[var(--border-subtle)] px-4 py-3 sticky top-0 z-30 shadow-xs">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white font-bold flex items-center justify-center text-xs">
              IC
            </div>
            <div>
              <span className="font-bold text-xs text-[var(--text-primary)]">ID Cardo Parent Portal</span>
              <div className="text-[9px] text-[var(--text-muted)]">DPDP Act 2023 Sec 9</div>
            </div>
          </div>

          {/* Language Toggle (English / Hindi) */}
          <div className="flex items-center gap-1 bg-[var(--bg-secondary)] p-1 rounded-lg text-xs border border-[var(--border-subtle)]">
            <button
              onClick={() => setLang("en")}
              className={`px-2 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                lang === "en" ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs font-bold" : "text-[var(--text-muted)]"
              }`}
            >
              English
            </button>
            <button
              onClick={() => setLang("hi")}
              className={`px-2 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                lang === "hi" ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs font-bold" : "text-[var(--text-muted)]"
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-md mx-auto px-4 py-6 flex-1 w-full space-y-4">
        {/* Child Record Card */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-subtle)] flex items-center justify-center font-bold text-sm">
              DPS
            </div>
            <div>
              <h1 className="text-xs font-bold text-[var(--text-primary)]">
                {lang === "en" ? student.school : student.schoolHi}
              </h1>
              <span className="text-[10px] text-[var(--text-muted)]">
                {lang === "en" ? "Identity Card Issuance Consent" : "पहचान पत्र जारी करने हेतु अभिभावक सहमति"}
              </span>
            </div>
          </div>

          {/* Student Photo and Info */}
          <div className="flex items-center gap-4 bg-[var(--bg-secondary)] p-3.5 rounded-2xl border border-[var(--border-subtle)]">
            <img
              src={student.photoUrl}
              alt={student.name}
              className="w-16 h-20 rounded-xl object-cover border-2 border-[var(--border-subtle)] shadow-sm flex-shrink-0"
            />
            <div className="space-y-1 text-xs">
              <div className="font-semibold text-sm text-[var(--text-primary)]">
                {lang === "en" ? student.name : student.nameHi}
              </div>
              <div className="text-[11px] font-medium text-[var(--text-muted)]">
                {lang === "en" ? student.classGrade : student.classGradeHi}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                {lang === "en" ? "Admission No" : "प्रवेश संख्या"}: {student.admissionNo}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)] pt-0.5">
                <span className="font-bold text-red-700 dark:text-red-400">🩸 {student.bloodGroup}</span>
                <span>•</span>
                <span>📞 {student.emergencyContact}</span>
              </div>
            </div>
          </div>

          {/* Statutory DPDP Disclosure */}
          <div className="p-3.5 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-2xl space-y-2 text-xs text-[var(--text-primary)]">
            <div className="font-bold flex items-center gap-1.5 text-[var(--text-primary)]">
              <ShieldCheck className="w-4 h-4 text-[var(--text-primary)]" />
              <span>
                {lang === "en"
                  ? "Digital Personal Data Protection (DPDP) Act 2023"
                  : "डिजिटल व्यक्तिगत डेटा संरक्षण (डीपीडीपी) अधिनियम 2023"}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
              {lang === "en"
                ? "This photograph and contact data will be used strictly by authorized partners to print and laminate your child's official school ID card. No Aadhaar number, religion, or biometric fingerprints are collected or shared."
                : "इस फोटो और संपर्क जानकारी का उपयोग केवल आपके बच्चे का आधिकारिक स्कूल पहचान पत्र छापने के लिए किया जाएगा। कोई आधार संख्या, धर्म या बायोमेट्रिक फिंगरप्रिंट एकत्र या साझा नहीं किए जाते हैं।"}
            </p>
          </div>

          {/* Action Buttons */}
          {!consentGranted ? (
            <div className="space-y-2 pt-2">
              <button
                onClick={handleGrantConsent}
                className="w-full py-3 px-4 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-medium rounded-xl shadow-2xs transition-colors text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {lang === "en"
                    ? "Grant Consent as Parent / Guardian"
                    : "अभिभावक के रूप में सहमति प्रदान करें"}
                </span>
              </button>

              <button
                onClick={() => setShowCorrectionModal(true)}
                className="w-full py-2.5 px-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] font-semibold rounded-2xl transition-colors text-xs cursor-pointer"
              >
                {lang === "en" ? "Request Information Correction" : "जानकारी में सुधार का अनुरोध करें"}
              </button>
            </div>
          ) : (
            <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-2xl text-center space-y-2 animate-fade-in">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="font-bold text-xs text-[var(--text-primary)]">
                {lang === "en" ? "Consent Granted & Sealed Digitally" : "सहमति सफलतापूर्वक दर्ज की गई"}
              </div>
              <div className="text-[10px] text-emerald-700 dark:text-emerald-400 tabular-nums font-medium">
                TIMESTAMP: 29 NOV 2026 • SIGNED BY {student.guardianName}
              </div>
            </div>
          )}
        </div>

        {/* Modal: Request Correction */}
        {showCorrectionModal && (
          <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-[var(--bg-card)] rounded-2xl max-w-sm w-full p-6 shadow-xl border border-[var(--border-subtle)] space-y-4 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                <h3 className="text-xs font-bold text-[var(--text-primary)]">
                  {lang === "en" ? "Request Data Correction" : "सुधार का अनुरोध"}
                </h3>
                <button
                  onClick={() => setShowCorrectionModal(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {correctionSubmitted ? (
                <div className="p-4 bg-[var(--bg-secondary)] text-emerald-700 dark:text-emerald-400 rounded-2xl text-xs text-center font-bold border border-[var(--border-subtle)]">
                  {lang === "en"
                    ? "Correction sent to class teacher Meera Krishnan."
                    : "सुधार अनुरोध कक्षा अध्यापिका को भेज दिया गया है।"}
                </div>
              ) : (
                <form onSubmit={handleCorrectionSubmit} className="space-y-3 text-xs">
                  <p className="text-[var(--text-muted)] text-[11px]">
                    {lang === "en"
                      ? "Tell the class teacher which detail is incorrect (e.g. updated emergency phone, blood group, spelling):"
                      : "कक्षा अध्यापिका को बताएं कि कौन सा विवरण गलत है:"}
                  </p>
                  <textarea
                    rows={3}
                    value={correctionNote}
                    onChange={(e) => setCorrectionNote(e.target.value)}
                    placeholder={lang === "en" ? "Enter correction details..." : "सुधार का विवरण लिखें..."}
                    className="w-full bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                    required
                  />
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowCorrectionModal(false)}
                      className="px-3 py-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] rounded-lg text-xs cursor-pointer"
                    >
                      {lang === "en" ? "Cancel" : "रद्द करें"}
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white text-white font-bold rounded-lg text-xs cursor-pointer"
                    >
                      {lang === "en" ? "Submit to School" : "स्कूल को भेजें"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Footer */}
      <footer className="text-center text-[10px] text-[var(--text-muted)] py-4 border-t border-[var(--border-subtle)]">
        ID Cardo Secure Parent Consent Gateway • DPDP Compliance ID: TKN-DPS-2026-X9921
      </footer>
    </div>
  );
}

export default function ParentConsentPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] flex items-center justify-center text-xs text-[var(--text-muted)]">
          Loading parent portal...
        </div>
      }
    >
      <ParentConsentContent />
    </React.Suspense>
  );
}

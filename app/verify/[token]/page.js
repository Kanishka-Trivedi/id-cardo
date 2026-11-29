"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ShieldCheck,
  CheckCircle2,
  Building2,
  Lock,
  Phone,
  QrCode,
  Calendar,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

function CardVerificationContent() {
  const params = useParams();
  const token = params.token || "DEMO-CARD-TOKEN-881";

  const credential = {
    studentName: "Aarav Sharma",
    admissionNo: "ICR-2026-9041",
    classGrade: "Class 6 - Section A",
    rollNo: "01",
    schoolName: "Delhi Public School, R.K. Puram",
    udiseNumber: "07040200101",
    board: "CBSE Affiliated",
    academicCycle: "2026 - 2027",
    validTill: "31 March 2027",
    status: "valid", // valid, expired, revoked
    photoUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=300&h=400&fit=crop",
    schoolPhone: "+91 11 4911 5500",
    sha256Digest: "sha256-e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    batchRef: "BAT-2026-092",
    plantRef: "ID Cardo NCR Central Print Facility (NCR-NOIDA-01)",
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between p-4 selection:bg-emerald-500 selection:text-white">
      {/* Top Header */}
      <header className="max-w-md mx-auto w-full pt-4 flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white font-bold flex items-center justify-center text-xs">
            ✓
          </div>
          <span className="font-extrabold text-sm text-white">ID Cardo Public Trust Ledger</span>
        </div>
        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
          SECURE SCAN
        </span>
      </header>

      {/* Main Scanned Credential Card (PUB-07) */}
      <main className="max-w-md mx-auto w-full py-6 flex-1">
        <div className="bg-white text-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-6">
          {/* Authentic Verification Stamp Banner */}
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black text-emerald-950 uppercase tracking-wide">
                AUTHENTIC ENROLLED STUDENT
              </div>
              <div className="text-[10px] text-emerald-800 font-medium">
                Cryptographically certified by institution & manufacturing plant
              </div>
            </div>
          </div>

          {/* Student Portrait & Key Attributes */}
          <div className="text-center space-y-3">
            <div className="relative inline-block">
              <img
                src={credential.photoUrl}
                alt={credential.studentName}
                className="w-24 h-28 mx-auto rounded-2xl object-cover border-4 border-slate-100 shadow-md"
              />
              <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md border-2 border-white">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>

            <div>
              <h1 className="text-lg font-black text-slate-900">{credential.studentName}</h1>
              <div className="text-xs font-bold text-blue-700">{credential.classGrade}</div>
              <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                {credential.schoolName} (UDISE: {credential.udiseNumber})
              </div>
            </div>
          </div>

          {/* Details Table */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Admission No:</span>
              <span className="font-mono font-bold text-slate-900">{credential.admissionNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Roll Number:</span>
              <span className="font-semibold text-slate-800">{credential.rollNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Academic Year:</span>
              <span className="font-semibold text-slate-800">{credential.academicCycle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Card Expiration:</span>
              <span className="font-semibold text-emerald-700">{credential.validTill}</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-200">
              <span className="text-slate-500">Production Hub:</span>
              <span className="text-slate-700 text-[11px] truncate max-w-[200px]">{credential.plantRef}</span>
            </div>
          </div>

          {/* Cryptographic SHA-256 Digest Tag */}
          <div className="p-3 bg-slate-900 text-white rounded-xl space-y-1 text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">
              Tamper-Evident SHA-256 Digest
            </div>
            <div className="font-mono text-[9px] text-emerald-400 break-all select-all">
              {credential.sha256Digest}
            </div>
          </div>

          {/* School Help Contact */}
          <a
            href={`tel:${credential.schoolPhone}`}
            className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-slate-500" />
            <span>Call School Administrative Desk ({credential.schoolPhone})</span>
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-[10px] text-slate-500 py-3 border-t border-slate-800">
        ID Cardo Public Authentication Gateway • Scanned via physical CR80 dynamic QR code
      </footer>
    </div>
  );
}

export default function CardVerificationPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 flex items-center justify-center text-xs text-slate-400">
          Verifying security signature...
        </div>
      }
    >
      <CardVerificationContent />
    </React.Suspense>
  );
}

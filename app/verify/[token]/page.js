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
    <div className="min-h-screen bg-[#F6F1E9] text-[#2B2118] flex flex-col justify-between p-4 selection:bg-[#8A5A2B] selection:text-[#FBF8F3]">
      {/* Top Header */}
      <header className="max-w-md mx-auto w-full pt-4 flex items-center justify-between border-b border-[#D9CDB8] pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#8A5A2B] text-[#FBF8F3] font-bold flex items-center justify-center text-xs">
            ✓
          </div>
          <span className="font-extrabold text-sm text-[#2B2118]">ID Cardo Public Trust Ledger</span>
        </div>
        <span className="text-[10px] font-mono font-bold text-[#4E6E58] bg-[#E9DFCF] px-2 py-0.5 rounded border border-[#D9CDB8]">
          SECURE SCAN
        </span>
      </header>

      {/* Main Scanned Credential Card (PUB-07) */}
      <main className="max-w-md mx-auto w-full py-6 flex-1">
        <div className="bg-[#FBF8F3] text-[#2B2118] rounded-3xl p-6 shadow-xl border border-[#D9CDB8] space-y-6">
          {/* Authentic Verification Stamp Banner */}
          <div className="p-3.5 bg-[#E9DFCF] border border-[#D9CDB8] rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#4E6E58] text-[#FBF8F3] flex items-center justify-center flex-shrink-0 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black text-[#2B2118] uppercase tracking-wide">
                AUTHENTIC ENROLLED STUDENT
              </div>
              <div className="text-[10px] text-[#7A6A58] font-medium">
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
                className="w-24 h-28 mx-auto rounded-2xl object-cover border-4 border-[#E9DFCF] shadow-md"
              />
              <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-[#4E6E58] text-[#FBF8F3] flex items-center justify-center shadow-md border-2 border-[#FBF8F3]">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>

            <div>
              <h1 className="text-lg font-black text-[#2B2118]">{credential.studentName}</h1>
              <div className="text-xs font-bold text-[#8A5A2B]">{credential.classGrade}</div>
              <div className="text-[11px] text-[#7A6A58] font-medium mt-0.5">
                {credential.schoolName} (UDISE: {credential.udiseNumber})
              </div>
            </div>
          </div>

          {/* Details Table */}
          <div className="p-4 bg-[#E9DFCF]/60 border border-[#D9CDB8] rounded-2xl space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#7A6A58]">Admission No:</span>
              <span className="font-mono font-bold text-[#2B2118]">{credential.admissionNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A6A58]">Roll Number:</span>
              <span className="font-semibold text-[#2B2118]">{credential.rollNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A6A58]">Academic Year:</span>
              <span className="font-semibold text-[#2B2118]">{credential.academicCycle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A6A58]">Card Expiration:</span>
              <span className="font-semibold text-[#4E6E58]">{credential.validTill}</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-[#D9CDB8]">
              <span className="text-[#7A6A58]">Production Hub:</span>
              <span className="text-[#2B2118] text-[11px] truncate max-w-[200px]">{credential.plantRef}</span>
            </div>
          </div>

          {/* Cryptographic SHA-256 Digest Tag */}
          <div className="p-3 bg-[#2B2118] text-[#FBF8F3] rounded-xl space-y-1 text-center">
            <div className="text-[10px] text-[#D9CDB8] uppercase font-semibold">
              Tamper-Evident SHA-256 Digest
            </div>
            <div className="font-mono text-[9px] text-[#E9DFCF] break-all select-all">
              {credential.sha256Digest}
            </div>
          </div>

          {/* School Help Contact */}
          <a
            href={`tel:${credential.schoolPhone}`}
            className="w-full py-2.5 px-4 bg-[#E9DFCF] hover:bg-[#D9CDB8] text-[#2B2118] font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors border border-[#D9CDB8]"
          >
            <Phone className="w-3.5 h-3.5 text-[#8A5A2B]" />
            <span>Call School Administrative Desk ({credential.schoolPhone})</span>
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-[10px] text-[#7A6A58] py-3 border-t border-[#D9CDB8]">
        ID Cardo Public Authentication Gateway • Scanned via physical CR80 dynamic QR code
      </footer>
    </div>
  );
}

export default function CardVerificationPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F1E9] flex items-center justify-center text-xs text-[#7A6A58]">
          Verifying security signature...
        </div>
      }
    >
      <CardVerificationContent />
    </React.Suspense>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import resellerService from "@/services/resellerService";
import {
  Eye,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Send,
  Download,
  CheckCircle2,
  Lock,
  QrCode,
  Building2,
} from "@/components/ui/icons";

function WatermarkedProofContent() {
  const params = useParams();
  const batchId = params.batchId;

  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cardIndex, setCardIndex] = useState(0);
  const [viewSide, setViewSide] = useState("front");
  const [zoomLevel, setZoomLevel] = useState(100);
  const [actionSuccess, setActionSuccess] = useState(null);

  // Mock batch cards for proof viewing
  const sampleCards = [
    {
      name: "Aarav Sharma",
      admNo: "ICR-2026-9041",
      classGrade: "Class 6",
      section: "A",
      rollNo: "01",
      dob: "12 May 2014",
      bloodGroup: "O+",
      emergency: "+91 98110 11223",
      photo: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=300&h=400&fit=crop",
    },
    {
      name: "Bhavna Patel",
      admNo: "ICR-2026-9042",
      classGrade: "Class 6",
      section: "A",
      rollNo: "02",
      dob: "18 Aug 2014",
      bloodGroup: "B+",
      emergency: "+91 98220 33445",
      photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&h=400&fit=crop",
    },
    {
      name: "Chirag Singhania",
      admNo: "ICR-2026-9043",
      classGrade: "Class 6",
      section: "A",
      rollNo: "03",
      dob: "05 Nov 2014",
      bloodGroup: "AB+",
      emergency: "+91 98330 99888",
      photo: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&h=400&fit=crop",
    },
  ];

  useEffect(() => {
    if (batchId) {
      loadBatch();
    }
  }, [batchId]);

  const loadBatch = async () => {
    try {
      const data = await resellerService.getBatchById(batchId);
      setBatch(data);
    } catch (err) {
      console.error("Batch not found:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProof = async () => {
    try {
      await resellerService.submitBatchProof(batchId);
      setActionSuccess("Proof successfully dispatched to School Principal for digital sign-off.");
      loadBatch();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err) {
      alert("Failed to submit proof: " + err.message);
    }
  };

  const currentStudent = sampleCards[cardIndex] || sampleCards[0];

  if (loading) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Loading Watermarked Proof...">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading proof stream...</div>
        </PageContainer>
      </AppShell>
    );
  }

  if (!batch) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Batch Not Found">
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-rose-600 font-semibold">The requested batch could not be found.</p>
            <Link
              href="/reseller/batches"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Batches</span>
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="reseller">
      <PageContainer
        title="Watermarked Proof Inspector"
        subtitle={`Batch: ${batch.batchName} (${batch.id}) • Watermark: ${batch.proofWatermark}`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href={`/reseller/batches/${batch.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Batch Details</span>
            </Link>

            <Link
              href="/reseller/downloads"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF Proof</span>
            </Link>

            {batch.status === "proof_generated" && (
              <button
                onClick={handleSubmitProof}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit to School</span>
              </button>
            )}
          </div>
        }
      >
        {/* Success Alert */}
        {actionSuccess && (
          <div className="p-3.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-xl flex items-center gap-2 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>
            Watermarked 150 DPI proof preview (Decision D2); 300 DPI print files dispatch directly to plant upon school approval.
          </span>
        </p>

        {/* Card Inspector Controls */}
        <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Card Carousel Navigation */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCardIndex((prev) => Math.max(prev - 1, 0))}
              disabled={cardIndex === 0}
              className="p-1.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Card {cardIndex + 1} of {sampleCards.length} in Sample (Batch Total: {batch.cardCount})
            </span>
            <button
              onClick={() => setCardIndex((prev) => Math.min(prev + 1, sampleCards.length - 1))}
              disabled={cardIndex === sampleCards.length - 1}
              className="p-1.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Front / Back Toggle */}
          <div className="flex items-center gap-1 bg-[var(--bg-secondary)] p-1 rounded-lg">
            <button
              onClick={() => setViewSide("front")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                viewSide === "front"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Front Side
            </button>
            <button
              onClick={() => setViewSide("back")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                viewSide === "back"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Back Side
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setZoomLevel((prev) => Math.max(prev - 25, 75))}
              className="p-1.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs tabular-nums text-[var(--text-secondary)] w-12 text-center">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel((prev) => Math.min(prev + 25, 150))}
              className="p-1.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoomLevel(100)}
              className="p-1.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
              title="Actual 1:1 Scale"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Visual Watermarked Proof Viewport */}
        <div className="bg-slate-900/90 rounded-xl p-4 sm:p-8 min-h-[380px] sm:min-h-[460px] flex items-center justify-center relative overflow-x-auto border border-slate-800 shadow-inner w-full">
          {/* Simulated 1:1 CR80 ID Card with scale */}
          <div
            style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: "center center" }}
            className="transition-transform duration-200"
          >
            {viewSide === "front" ? (
              // FRONT SIDE WITH WATERMARK OVERLAY
              <div className="w-[310px] sm:w-[380px] max-w-full h-[196px] sm:h-[240px] rounded-2xl bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-4 sm:p-5 shadow-2xl relative overflow-hidden border-2 border-white/30 flex flex-col justify-between">
                {/* Indelible Diagonal Watermark (Decision D2) */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none rotate-[-25deg] select-none z-30">
                  <div className="text-center">
                    <span className="text-white/25 font-black text-2xl tracking-widest border-4 border-white/25 px-4 py-2 uppercase rounded-lg">
                      DIGITAL PROOF
                    </span>
                    <div className="text-[10px] text-white/30 font-bold tracking-widest mt-1">
                      NOT FOR PRODUCTION ISSUE
                    </div>
                  </div>
                </div>

                {/* Top Accent Stripe */}
                <div className="absolute top-0 left-0 right-0 h-2 bg-amber-400" />

                {/* School Header */}
                <div className="flex items-center gap-2.5 z-10">
                  <div className="w-9 h-9 rounded-full bg-[var(--bg-card)]/20 backdrop-blur-md flex items-center justify-center text-xs font-black border border-white/40">
                    DPS
                  </div>
                  <div>
                    <div className="text-xs font-extrabold tracking-wider">{batch.schoolName.toUpperCase()}</div>
                    <div className="text-[9px] text-white/70">Affiliated to CBSE, New Delhi</div>
                  </div>
                </div>

                {/* Student Photo & Details */}
                <div className="flex items-center gap-4 my-auto z-10">
                  <img
                    src={currentStudent.photo}
                    alt="Student"
                    className="w-16 h-20 rounded-md object-cover border-2 border-white/50 shadow-2xs"
                  />
                  <div className="text-left space-y-1">
                    <div className="text-sm font-bold text-amber-200">{currentStudent.name}</div>
                    <div className="text-xs text-white/90 font-medium">
                      {currentStudent.classGrade} - Section {currentStudent.section} (Roll: {currentStudent.rollNo})
                    </div>
                    <div className="text-[10px] text-white/70">
                      Admission No: <span className="tabular-nums text-white font-semibold">{currentStudent.admNo}</span>
                    </div>
                    <div className="text-[10px] text-white/70">
                      Blood Group: <span className="text-rose-300 font-bold">{currentStudent.bloodGroup}</span> • DOB: {currentStudent.dob}
                    </div>
                  </div>
                </div>

                {/* Footer Security Strip */}
                <div className="flex items-center justify-between text-[9px] text-white/70 pt-2 border-t border-white/20 z-10">
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-300" />
                    <span>DIGITAL PROOF COPY</span>
                  </div>
                  <div className="flex items-center gap-1 bg-[var(--bg-card)]/10 px-2 py-0.5 rounded">
                    <QrCode className="w-3 h-3" />
                    <span className="tabular-nums text-[8px]">VALID 2026-27</span>
                  </div>
                </div>
              </div>
            ) : (
              // BACK SIDE WITH WATERMARK OVERLAY
              <div className="w-[310px] sm:w-[380px] max-w-full h-[196px] sm:h-[240px] rounded-2xl bg-slate-900 text-white p-4 sm:p-5 shadow-2xl relative overflow-hidden border-2 border-white/30 flex flex-col justify-between">
                {/* Indelible Diagonal Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none rotate-[-25deg] select-none z-30">
                  <div className="text-center">
                    <span className="text-white/25 font-black text-2xl tracking-widest border-4 border-white/25 px-4 py-2 uppercase rounded-lg">
                      DIGITAL PROOF
                    </span>
                    <div className="text-[10px] text-white/30 font-bold tracking-widest mt-1">
                      NOT FOR PRODUCTION ISSUE
                    </div>
                  </div>
                </div>

                <div className="text-center border-b border-slate-700 pb-2 z-10">
                  <div className="text-xs font-bold text-amber-300">GENERAL TERMS & CONDITIONS</div>
                  <div className="text-[9px] text-[var(--text-muted)]">This card remains the property of the school.</div>
                </div>

                <div className="text-left text-[10px] text-slate-300 space-y-1 z-10">
                  <div>1. If found, please return to school administrative office.</div>
                  <div>2. Loss must be reported immediately to the class teacher.</div>
                  <div className="pt-1 text-slate-200">
                    Emergency Contact: <span className="font-bold text-amber-300">{currentStudent.emergency}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-700 z-10">
                  <div className="text-[9px] text-[var(--text-muted)]">
                    <div>Authorized Signatory</div>
                    <div className="text-[8px] text-[var(--text-muted)] tabular-nums">DIGITALLY SIGNED</div>
                  </div>
                  <div className="w-12 h-12 bg-[var(--bg-card)]/10 rounded flex items-center justify-center p-1">
                    <QrCode className="w-10 h-10 text-slate-300" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Proof Metadata Footer */}
        <div className="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-secondary)] gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[var(--text-muted)]" />
            <span>Pre-Press Cryptographic Hash:</span>
            <span className="tabular-nums text-[var(--text-primary)] font-semibold">{batch.hashDigest.slice(0, 32)}...</span>
          </div>

          <div className="flex items-center gap-3">
            <span>Proof Status:</span>
            <StatusChip
              status={batch.status === "proof_approved" ? "approved" : "pending"}
              label={batch.status.replace(/_/g, " ").toUpperCase()}
            />
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function ResellerWatermarkedProofPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Loading proof viewer...</div>
        </div>
      }
    >
      <WatermarkedProofContent />
    </React.Suspense>
  );
}

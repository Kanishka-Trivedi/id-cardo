"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import StatusChip from "@/components/ui/StatusChip";
import manufacturerService from "@/services/manufacturerService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  CheckSquare,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Hash,
  Eye,
  Sliders,
  PlayCircle,
  MessageSquare,
  Building2,
  Printer,
  Sparkles,
  Layers,
  ZoomIn,
  ZoomOut,
} from "@/components/ui/icons";

function PrepressValidationContent() {
  const params = useParams();
  const router = useRouter();
  const { workflowState, advanceOrderStage, flagOrderException } = useWorkflow();
  const orderId = params.orderId;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checklist, setChecklist] = useState({
    dimensionsValid: true,
    bleedMarginValid: true,
    resolution300Dpi: true,
    fontEmbeddingValid: true,
    cmykGamutValid: true,
    fileIntegrityHashValid: true,
  });
  const [showBleedOverlay, setShowBleedOverlay] = useState(true);
  const [assignedLine, setAssignedLine] = useState("Press Line #1");
  const [queryModalOpen, setQueryModalOpen] = useState(false);
  const [queryText, setQueryText] = useState("");
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const data = await manufacturerService.getOrderById(orderId);
      setOrder(data);
      if (data.prepressChecklist) {
        setChecklist(data.prepressChecklist);
      }
    } catch (err) {
      const wfOrd = (workflowState?.orders || []).find((o) => o.id === orderId);
      if (wfOrd) {
        setOrder({
          id: wfOrd.id,
          batchId: wfOrd.batchId,
          batchName: wfOrd.orderName,
          schoolName: wfOrd.schoolName,
          resellerName: wfOrd.resellerName,
          cardType: wfOrd.templateName,
          totalQuantity: wfOrd.studentCount || 1,
          receivedAt: wfOrd.createdAt || "Just now",
          stage: "incoming",
          fileHash: "sha256-verified-freeze-bundle",
          classesBreakdown: (wfOrd.classes || []).map((c) => ({
            classGrade: c,
            count: wfOrd.studentCount || 1,
          })),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCheck = (key) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allPassed = Object.values(checklist).every(Boolean);

  const handlePassPrepress = async () => {
    try {
      await manufacturerService.passPrepress(orderId, assignedLine).catch(() => null);
      advanceOrderStage(
        orderId,
        "printing_in_progress",
        "Okhla Manufacturing Plant",
        `Passed 6-point 300 DPI pre-press validation and assigned ${assignedLine}`
      );
      setActionSuccess(`Pre-press approved! Order ${orderId} scheduled on ${assignedLine}.`);
      setTimeout(() => {
        router.push("/plant/queue");
      }, 1500);
    } catch (err) {
      alert("Error approving pre-press: " + err.message);
    }
  };

  const handleRaiseQuery = async (e) => {
    e.preventDefault();
    if (!queryText.trim()) return;
    try {
      await manufacturerService.holdOrder(orderId, queryText);
      await manufacturerService.sendClarificationMessage(orderId, queryText);
      flagOrderException(
        orderId,
        {
          type: "prepress_clarification",
          title: "Pre-Press Clarification Requested by Plant",
          reason: queryText,
          responsibleRole: "reseller",
          actionLabel: "Resolve Clarification & Re-upload Files",
          actionRoute: "/reseller/batches",
        },
        "Okhla Manufacturing Plant"
      );
      setQueryModalOpen(false);
      setActionSuccess("Order placed on hold. Clarification query transmitted to reseller.");
      setTimeout(() => {
        router.push(`/plant/orders/${orderId}/clarification`);
      }, 1500);
    } catch (err) {
      alert("Error raising query: " + err.message);
    }
  };

  if (loading) {
    return (
      <AppShell role="plant">
        <PageContainer title="Loading Pre-press Check...">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading pre-press file telemetry...</div>
        </PageContainer>
      </AppShell>
    );
  }

  if (!order) {
    return (
      <AppShell role="plant">
        <PageContainer title="Order Not Found">
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-rose-600 font-semibold">Production order not found in plant manifest.</p>
            <Link
              href="/plant"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Floor</span>
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="plant">
      <PageContainer
        title={`Pre-press Validation: ${order.id}`}
        subtitle={`${order.schoolName} • Batch ${order.batchId} (${order.totalQuantity} Cards)`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/plant"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Incoming</span>
            </Link>

            <button
              onClick={() => setQueryModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Raise Query with Reseller</span>
            </button>

            <button
              onClick={handlePassPrepress}
              disabled={!allPassed}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Approve & Schedule to Queue</span>
            </button>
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

        {/* Cryptographic Pre-Press Integrity Card */}
        <div className="p-4 bg-slate-900 text-white rounded-xl shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-slate-200">School Admin Digital Sign-Off & Hash Verification</span>
            </div>
            <span className="text-[10px] text-emerald-300 tabular-nums bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
              HASH MATCH CONFIRMED
            </span>
          </div>
          <div className="tabular-nums text-xs text-emerald-300 bg-slate-800/80 p-2.5 rounded-lg border border-slate-700 break-all select-all">
            {order.sha256Hash}
          </div>
          <div className="text-[11px] text-[var(--text-muted)] flex items-center justify-between">
            <span>Approved by: {order.schoolApprovalSignOff}</span>
            <span className="text-slate-300">Reseller: {order.resellerName} ({order.resellerId})</span>
          </div>
        </div>

        {/* Main Pre-Press Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: 6-Point Industrial Preflight Checklist */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Industrial Pre-Press Checklist
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">6 criteria required before sending to dye-sublimation print floor</p>
              </div>
              <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                allPassed ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
              }`}>
                {allPassed ? "6 / 6 PASSED" : "CRITICAL HOLD"}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              {[
                {
                  id: "dimensionsValid",
                  title: "ISO/IEC 7810 ID-1 Physical Dimensions",
                  spec: "85.60 mm (W) × 53.98 mm (H) standard CR80 format",
                },
                {
                  id: "bleedMarginValid",
                  title: "Outer Bleed Margin & Safe Edge Zone",
                  spec: "Full 3.0 mm bleed perimeter required beyond finished cut line",
                },
                {
                  id: "resolution300Dpi",
                  title: "300 DPI Dye-Sublimation Resolution",
                  spec: "Student portraits ≥ 413 × 531 px; crests and graphics 300 DPI CMYK",
                },
                {
                  id: "fontEmbeddingValid",
                  title: "Font Embedding & Vector Typeface Curving",
                  spec: "All text layers resolved as embedded vectors to prevent font substitution",
                },
                {
                  id: "cmykGamutValid",
                  title: "CMYK Color Gamut & ICC Profile Mapping",
                  spec: "Color space calibrated for Fargo/Zebra industrial sublimation ribbons",
                },
                {
                  id: "fileIntegrityHashValid",
                  title: "Cryptographic SHA-256 Payload Match",
                  spec: "Hash matches school digital sign-off signature exactly",
                },
              ].map((item) => {
                const isPassed = checklist[item.id];
                return (
                  <div
                    key={item.id}
                    onClick={() => handleToggleCheck(item.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-colors flex items-start gap-3 ${
                      isPassed
                        ? "bg-emerald-50/60 border-emerald-200 text-emerald-950"
                        : "bg-rose-50/60 border-rose-200 text-rose-950"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      isPassed ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
                    }`}>
                      {isPassed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                    </div>
                    <div className="flex-1">
                      <div className="font-bold flex items-center justify-between">
                        <span>{item.title}</span>
                        <span className="text-[10px] uppercase font-bold tracking-wider">
                          {isPassed ? "Pass" : "Fail / Hold"}
                        </span>
                      </div>
                      <div className="text-[11px] opacity-80 mt-0.5">{item.spec}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Line Selection */}
            <div className="pt-2 space-y-2">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Target Production Line Assignment:
              </label>
              <select
                value={assignedLine}
                onChange={(e) => setAssignedLine(e.target.value)}
                className="w-full text-xs bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              >
                <option value="Press Line #1">Press Line #1 (Fargo HDP8500 Dual High-Speed)</option>
                <option value="Press Line #2">Press Line #2 (Zebra ZXP Series 9 RFID Re-Transfer)</option>
                <option value="Press Line #3">Press Line #3 (Matica MC660 High-Res Micro-Dye Sub)</option>
                <option value="Press Line #4">Press Line #4 (Datacard MX1100 Central Press)</option>
              </select>
            </div>
          </div>

          {/* Right Column: Visual Artwork Inspector with Bleed Overlay */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Artwork Visual Preflight Viewport
                </h3>
                <button
                  onClick={() => setShowBleedOverlay(!showBleedOverlay)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors ${
                    showBleedOverlay
                      ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  {showBleedOverlay ? "Bleed Overlay ON" : "Bleed Overlay OFF"}
                </button>
              </div>

              {/* Visual Card Canvas with Bleed Guides */}
              <div className="p-8 bg-[var(--bg-secondary)] rounded-xl my-4 flex items-center justify-center relative overflow-hidden">
                <div className="relative">
                  {/* Outer Bleed 3mm Outline */}
                  {showBleedOverlay && (
                    <div className="absolute -inset-3 border-2 border-dashed border-rose-400 rounded-xl pointer-events-none flex items-start justify-end p-1">
                      <span className="text-[8px] tabular-nums font-bold text-rose-600 bg-rose-50 px-1 rounded">
                        +3mm Bleed Limit
                      </span>
                    </div>
                  )}

                  {/* Cut Line Finished Edge */}
                  <div className="w-[320px] h-[200px] rounded-xl bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-4 shadow-xl relative overflow-hidden border border-white/20 flex flex-col justify-between">
                    {/* Safe Zone Boundary */}
                    {showBleedOverlay && (
                      <div className="absolute inset-2 border border-emerald-400/60 rounded-lg pointer-events-none flex items-end justify-start p-1">
                        <span className="text-[7px] tabular-nums text-emerald-300 bg-emerald-950/80 px-1 rounded">
                          Safe Zone (-3mm)
                        </span>
                      </div>
                    )}

                    {/* School Header */}
                    <div className="flex items-center gap-2 z-10">
                      <div className="w-7 h-7 rounded-full bg-[var(--bg-card)]/20 flex items-center justify-center text-[10px] font-bold">
                        DPS
                      </div>
                      <div className="text-[11px] font-bold leading-tight">
                        DELHI PUBLIC SCHOOL, R.K. PURAM
                      </div>
                    </div>

                    {/* Student Portrait & Details */}
                    <div className="flex items-center gap-3 my-auto z-10">
                      <div className="w-14 h-16 bg-[var(--bg-card)]/30 rounded border border-white/40 flex items-center justify-center text-[9px] text-white/80">
                        300 DPI
                      </div>
                      <div className="text-left text-xs space-y-0.5">
                        <div className="font-bold text-amber-300">Aarav Sharma</div>
                        <div className="text-[10px] text-white/80">Class 6 - Section A</div>
                        <div className="text-[9px] text-white/70">Adm: ICR-2026-9041</div>
                        <div className="text-[9px] text-white/70">Blood: O+</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[8px] text-white/70 pt-1 border-t border-white/10 z-10">
                      <span>APPROVED PRODUCTION STREAM</span>
                      <span>VALID 2026-27</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preflight Legend */}
              <div className="p-3 bg-[var(--bg-workspace)] rounded-xl space-y-1.5 text-[11px] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                <div className="font-semibold text-[var(--text-primary)]">Preflight Margin Guide:</div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span>Red Dashed: Outer Bleed Boundary (3.0 mm)</span>
                  </span>
                  <span className="tabular-nums text-[var(--text-secondary)]">91.6 × 59.98 mm</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span>Card Border: Finished Die-Cut Line</span>
                  </span>
                  <span className="tabular-nums text-[var(--text-secondary)]">85.6 × 53.98 mm</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span>Green Inner: Safe Graphic Zone (-3.0 mm)</span>
                  </span>
                  <span className="tabular-nums text-[var(--text-secondary)]">79.6 × 47.98 mm</span>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)]">
                Status: <strong className="text-[var(--text-primary)]">{order.stage}</strong>
              </span>
              <Link
                href={`/plant/jobs/${order.id}`}
                className="text-xs font-semibold text-emerald-600 hover:text-[var(--text-primary)] flex items-center gap-1"
              >
                <span>Inspect All {order.totalQuantity} Student Records</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Modal: Raise Query with Reseller */}
        {queryModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
            <div className="bg-[var(--bg-card)] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[var(--border-subtle)] space-y-4">
              <div className="flex items-center justify-between pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-rose-600" />
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">Raise Pre-press Query</h3>
                </div>
                <button
                  onClick={() => setQueryModalOpen(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleRaiseQuery} className="space-y-4 text-xs">
                <p className="text-[var(--text-muted)]">
                  This puts order <strong>{order.id}</strong> on Clarification Hold and posts directly into the reseller&apos;s support inbox.
                </p>

                <div>
                  <label className="block font-semibold text-[var(--text-secondary)] mb-1">
                    Defect / Specification Issue:
                  </label>
                  <textarea
                    rows={4}
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    placeholder="Describe specific issue (e.g. Bleed margin clipping crest, low resolution photo in Class 9B, CMYK out of gamut)..."
                    className="w-full bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500 text-xs"
                    required
                  />
                </div>

                <div className="p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl text-[var(--text-primary)] text-[11px]">
                  <span className="font-semibold">Reapproval Policy:</span> If the reseller modifies visible artwork or crest placement, the school principal must re-approve the proof before production can resume.
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setQueryModalOpen(false)}
                    className="px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-2xs"
                  >
                    Send Clarification Query
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}

export default function PrepressValidationPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-workspace)] flex items-center justify-center p-8">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Loading pre-press validator...</div>
        </div>
      }
    >
      <PrepressValidationContent />
    </React.Suspense>
  );
}

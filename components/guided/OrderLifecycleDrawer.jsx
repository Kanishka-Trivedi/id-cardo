"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ORDER_LIFECYCLE_STAGES,
  ROLE_LABELS,
  calculateOrderProgress,
} from "@/services/workflowEngine";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/shadcn/sheet";
import { Badge } from "@/components/ui/shadcn/badge";
import { Button } from "@/components/ui/shadcn/button";
import { Progress, Alert, AlertTitle, AlertDescription, Separator } from "@/components/ui/shadcn/feedback";
import { Textarea, Label } from "@/components/ui/shadcn/input";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Lock,
  ShieldCheck,
  Truck,
  XCircle,
  RotateCcw,
} from "@/components/ui/icons";

const NEXT_STAGE_BY_KEY = {
  order_created: { next: "teacher_data_entry", label: "Send Order to Teachers" },
  teacher_data_entry: { next: "teacher_submitted", label: "Submit Student Records (Teacher)" },
  teacher_submitted: { next: "school_data_approved", label: "Mark Submitted for School Review" },
  school_data_approved: { next: "data_sharing_authorized", label: "Approve Student Dataset (School)" },
  data_sharing_authorized: { next: "reseller_data_received", label: "Authorize Data Sharing (School)" },
  reseller_data_received: { next: "proof_generated", label: "Confirm Data Access (Reseller)" },
  proof_generated: { next: "proof_submitted", label: "Compile Card Proofs (Reseller)" },
  proof_submitted: { next: "proof_approved", label: "Submit Proof to School (Reseller)" },
  proof_approved: { next: "released_to_plant", label: "Approve & Freeze Proof (Principal)" },
  released_to_plant: { next: "prepress_validated", label: "Release Production Package to Plant" },
  prepress_validated: { next: "printing_in_progress", label: "Pass Pre-Press Validation (Plant)" },
  printing_in_progress: { next: "qc_passed", label: "Complete Press Printing (Plant)" },
  qc_passed: { next: "packaged_dispatched", label: "Pass QC & Start Packing (Plant)" },
  packaged_dispatched: { next: "delivered", label: "Confirm Campus Delivery" },
};

/**
 * Interactive shadcn/ui Sheet displaying the 15-stage cross-role lifecycle for an independent order,
 * including frozen snapshots, exception/rejection triggers, and role-safe step progression.
 */
export default function OrderLifecycleDrawer({
  orderId,
  open,
  onOpenChange,
  viewerRole = "school",
}) {
  const { workflowState, advanceOrderStage, flagOrderException } = useWorkflow();
  const [exceptionNote, setExceptionNote] = useState("");
  const [showExceptionForm, setShowExceptionForm] = useState(false);

  const order = (workflowState.orders || []).find((o) => o.id === orderId);
  if (!order) return null;

  const prog = calculateOrderProgress(order);
  const currentStageMeta = ORDER_LIFECYCLE_STAGES[prog.index] || ORDER_LIFECYCLE_STAGES[0];
  const transition = NEXT_STAGE_BY_KEY[order.currentStageKey];
  const isOwnerForCurrentStep =
    currentStageMeta.owner === viewerRole ||
    (order.blocker && order.blocker.responsibleRole === viewerRole) ||
    viewerRole === "admin";

  const handleFlagException = () => {
    const reasonText =
      exceptionNote.trim() ||
      (viewerRole === "school"
        ? "Proof alignment or crest sizing needs correction before print freeze."
        : "Pre-press bleed / 300 DPI validation issue detected.");

    const blockerTargetRole =
      order.currentStageKey === "proof_approved" || order.currentStageKey === "prepress_validated"
        ? "reseller"
        : "teacher";

    flagOrderException(
      order.id,
      {
        type: viewerRole === "school" ? "proof_rejected" : "prepress_clarification",
        title: viewerRole === "school" ? "School Requested Proof Revision" : "Production Validation Exception",
        reason: reasonText,
        responsibleRole: blockerTargetRole,
        actionLabel: blockerTargetRole === "reseller" ? "Revise & Resubmit Proof" : "Correct Student Records",
        actionRoute: blockerTargetRole === "reseller" ? "/reseller/batches" : "/teacher/corrections",
      },
      ROLE_LABELS[viewerRole]
    );
    setExceptionNote("");
    setShowExceptionForm(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl">
        <SheetHeader>
          <div className="flex flex-wrap items-center gap-2 pr-6">
            <Badge variant="outline">{order.id}</Badge>
            <Badge variant={order.blocker ? "destructive" : order.statusCategory === "delivered" ? "success" : "info"}>
              {order.blocker ? "Blocked / Exception" : currentStageMeta.label}
            </Badge>
            {order.frozen && (
              <Badge variant="secondary">
                <Lock className="w-3 h-3" />
                <span>Snapshot Frozen</span>
              </Badge>
            )}
          </div>
          <SheetTitle>{order.orderName}</SheetTitle>
          <SheetDescription>
            {order.schoolName} · Session {order.academicSession} · {order.studentCount} cards ·{" "}
            <strong className="text-slate-900">
              {order.formattedTotal || `₹${((order.studentCount || 0) * (order.unitPrice || 45) * 1.18).toFixed(0)}`}
            </strong>{" "}
            · Reseller: {order.resellerName}
          </SheetDescription>
        </SheetHeader>

        <div className="py-4 space-y-5 flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1">
          {/* Progress */}
          <div className="p-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-muted)]">
                Order Lifecycle ({prog.index + 1} / {prog.total} stages)
              </span>
              <span className="font-bold text-[var(--text-primary)] tabular-nums">{prog.percent}%</span>
            </div>
            <Progress value={prog.percent} />
            <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] text-[var(--text-muted)]">
              <div>
                <span className="text-[var(--text-muted)] block">Template Version</span>
                <strong className="text-[var(--text-primary)]">{order.templateName} ({order.templateVersion})</strong>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">Dataset Snapshot</span>
                <strong className="text-[var(--text-primary)]">{order.datasetVersion}</strong>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">Order Total (GST incl.)</span>
                <strong className="text-[var(--text-primary)]">
                  {order.formattedTotal || `₹${((order.studentCount || 0) * (order.unitPrice || 45) * 1.18).toFixed(0)}`}
                </strong>
              </div>
            </div>
          </div>

          {/* Active Exception Blocker */}
          {order.blocker && (
            <Alert variant="destructive">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <AlertTitle>{order.blocker.title}</AlertTitle>
                <AlertDescription>{order.blocker.reason}</AlertDescription>
                <div className="text-[11px] font-semibold">
                  Responsible Role: {ROLE_LABELS[order.blocker.responsibleRole] || order.blocker.responsibleRole}
                </div>
                {isOwnerForCurrentStep && (
                  <Button
                    type="button"
                    size="sm"
                    variant="default"
                    onClick={() =>
                      advanceOrderStage(
                        order.id,
                        order.currentStageKey,
                        ROLE_LABELS[viewerRole],
                        "Exception resolved and workflow resumed"
                      )
                    }
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Resolve Blocker & Resume Order</span>
                  </Button>
                )}
              </div>
            </Alert>
          )}

          {/* Next Responsible Role Control */}
          {!order.blocker && order.currentStageKey !== "delivered" && (
            <div className="p-4 rounded-xl bg-white border border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-slate-900">
                  Current Responsible Role: {ROLE_LABELS[currentStageMeta.owner]}
                </div>
                <Badge variant={isOwnerForCurrentStep ? "success" : "warning"}>
                  {isOwnerForCurrentStep ? "Your Action" : `Waiting for ${ROLE_LABELS[currentStageMeta.owner]}`}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isOwnerForCurrentStep && transition ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="default"
                    onClick={() =>
                      advanceOrderStage(
                        order.id,
                        transition.next,
                        ROLE_LABELS[viewerRole],
                        `${transition.label} completed`
                      )
                    }
                  >
                    <span>{transition.label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                ) : (
                  <p className="text-xs text-slate-600">
                    This stage belongs to <strong>{ROLE_LABELS[currentStageMeta.owner]}</strong>. Switch role to act on their dashboard or review progress below.
                  </p>
                )}

                <Button asChild variant="outline" size="sm">
                  <Link href={currentStageMeta.actionRoute}>Open Stage Screen</Link>
                </Button>

                {isOwnerForCurrentStep && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                    onClick={() => setShowExceptionForm((v) => !v)}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Flag Exception / Reject</span>
                  </Button>
                )}
              </div>

              {showExceptionForm && (
                <div className="pt-2 border-t border-[#EDE3D6] space-y-2">
                  <Label htmlFor="exception-reason">Rejection / Clarification Reason</Label>
                  <Textarea
                    id="exception-reason"
                    value={exceptionNote}
                    onChange={(e) => setExceptionNote(e.target.value)}
                    placeholder="Describe the data, photo, bleed, or proof issue..."
                  />
                  <div className="flex justify-end gap-2">
                    <Button type="button" size="sm" variant="ghost" onClick={() => setShowExceptionForm(false)}>
                      Cancel
                    </Button>
                    <Button type="button" size="sm" variant="destructive" onClick={handleFlagException}>
                      Block & Notify Responsible Role
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          <Separator />

          {/* 15-Stage Ordered Timeline */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              End-to-End 15-Step Dependency Timeline
            </h4>
            <div className="space-y-1.5">
              {ORDER_LIFECYCLE_STAGES.map((stage, idx) => {
                const isDone =
                  order.currentStageKey === "delivered" ? true : idx < prog.index;
                const isCurrent = idx === prog.index && order.currentStageKey !== "delivered";
                const isBlocked = isCurrent && Boolean(order.blocker);

                return (
                  <div
                    key={stage.key}
                    className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl border text-xs ${
                      isBlocked
                        ? "bg-rose-50 border-rose-200 text-rose-950"
                        : isCurrent
                        ? "bg-white border-blue-300 text-slate-950 shadow-2xs"
                        : isDone
                        ? "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-slate-700"
                        : "bg-transparent border-transparent text-slate-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isBlocked ? (
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      ) : isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : isCurrent ? (
                        <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[9px] font-bold shrink-0">
                          {idx + 1}
                        </span>
                      )}
                      <span className="font-semibold truncate">{stage.label}</span>
                    </div>
                    <span className="text-[11px] font-medium shrink-0">
                      {ROLE_LABELS[stage.owner]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Audit History */}
          {order.history && order.history.length > 0 && (
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Order Audit History</span>
              </h4>
              <div className="space-y-1.5">
                {order.history.map((h, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-xs">
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--text-primary)]">{h.actor}</span>
                      <span>{h.timestamp}</span>
                    </div>
                    <div className="text-[var(--text-secondary)] mt-0.5">{h.note}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <SheetFooter>
          {order.trackingNumber && (
            <div className="text-xs text-slate-600 flex items-center gap-1.5 mr-auto">
              <Truck className="w-3.5 h-3.5 text-emerald-600" />
              <span>AWB: <strong>{order.trackingNumber}</strong></span>
            </div>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

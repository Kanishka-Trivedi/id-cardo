"use client";

import React, { useState } from "react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { AlertTriangle, ShieldAlert, CheckCircle2 } from "lucide-react";

export default function ResellerStatusDialog({
  isOpen,
  reseller,
  targetStatus, // 'suspended' | 'active'
  onClose,
  onConfirm,
}) {
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !reseller) return null;

  const isSuspending = targetStatus === "suspended";
  const isApproving = targetStatus === "active" && reseller.status === "pending";
  const isReinstating = targetStatus === "active" && reseller.status === "suspended";

  let title = "Confirm Status Change";
  let description = "";
  let severity = "medium";
  let confirmLabel = "Confirm Action";

  if (isSuspending) {
    title = `Suspend Reseller "${reseller.name}"?`;
    severity = "danger";
    confirmLabel = "Confirm Suspension & Revoke Grants";
    description = `Per Flow 13 (Exception Protocol): Suspending ${reseller.name} (${reseller.id}) immediately:
1. Blocks all new school auto-allocations in assigned territories.
2. Revokes all active student data sharing grants with immediate effect.
3. Queues ${reseller.assignedSchoolsCount} assigned schools for administrative reassignment.
Please document the administrative reason below:`;
  } else if (isApproving) {
    title = `Secondary Approval for "${reseller.name}"`;
    severity = "medium";
    confirmLabel = "Approve & Activate Partner";
    description = `Secondary Officer Sign-Off (Dual Custody §4):
Confirming credential inspection for ${reseller.name} (${reseller.id}).
GSTIN (${reseller.kyc.gstin}), PAN, and Bank details verified.
Upon approval, territory allocation for ${reseller.primaryZone} will become operational.`;
  } else if (isReinstating) {
    title = `Reinstate Reseller "${reseller.name}"?`;
    severity = "medium";
    confirmLabel = "Reinstate Partner";
    description = `Reinstating ${reseller.name} (${reseller.id}) will return the partner to Active status. Territory boundaries will be restored for future school allocations.`;
  }

  const handleConfirm = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      onConfirm?.({
        resellerId: reseller.id,
        targetStatus,
        reason: reason.trim() || (isSuspending ? "Administrative compliance flag" : "Secondary officer approval"),
      });
      setIsSubmitting(false);
      setReason("");
      onClose();
    }, 400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isSuspending
                ? "bg-rose-100 text-rose-600"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {isSuspending ? <ShieldAlert className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        {isSuspending && (
          <div className="space-y-1.5 pt-2">
            <label className="font-semibold text-slate-700 text-xs">
              Audit Reason / Case Reference <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Failure to submit verified physical dispatch logs; pending data privacy inquiry."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting || (isSuspending && !reason.trim())}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              isSuspending
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-violet-600 hover:bg-violet-700"
            }`}
          >
            {isSubmitting ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

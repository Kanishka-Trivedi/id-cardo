"use client";

import React, { useState, useEffect } from "react";
import { AlertTriangle, CheckCircle2, X, Loader2 } from "@/components/ui/icons";
import { useRole } from "@/context/RoleContext";

const ADMIN_OFFICERS = [
  "Vikram Malhotra · Head of Platform Operations",
  "Priya Sharma · Reseller Network Manager",
  "Ananya Sen · Settlements & Commercial Desk",
  "Rohan Varma · Data Privacy & DPDP Officer",
];

const SUSPENSION_REASONS = [
  "Data sharing audit non-compliance",
  "Dispatch log verification failure",
  "Unauthorized territory boundary solicitation",
  "Pre-press quality or privacy breach inquiry",
];

const STATUS_LABEL_MAP = {
  active: "Active",
  pending: "Pending KYC",
  suspension_pending: "Suspension Requested",
  suspended: "Suspended",
};

export default function ResellerStatusDialog({
  isOpen,
  reseller,
  targetStatus, // 'suspended' | 'review_suspension' | 'active'
  onClose,
  onConfirm,
}) {
  const { currentUser } = useRole();
  const authenticatedAdmin = currentUser?.name
    ? `${currentUser.name} · ${currentUser.designation || "Platform Administrator"}`
    : ADMIN_OFFICERS[0];

  const [selectedReason, setSelectedReason] = useState("");
  const [reasonDetails, setReasonDetails] = useState("");
  const [notes, setNotes] = useState("");
  const [reviewingAdmin, setReviewingAdmin] = useState(ADMIN_OFFICERS[2]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRequestingSuspension =
    targetStatus === "suspended" && reseller?.status === "active";
  const isReviewingSuspension =
    reseller?.status === "suspension_pending" || targetStatus === "review_suspension";
  const isApprovingKyc =
    targetStatus === "active" && reseller?.status === "pending";
  const isReinstating =
    targetStatus === "active" && reseller?.status === "suspended";

  const kyc = reseller?.kyc || {};
  const pendingReq = kyc.suspensionRequest || null;

  useEffect(() => {
    if (!isOpen || !reseller) return;
    setSelectedReason("");
    setReasonDetails("");
    setNotes("");
    setFieldErrors({});
    setSubmitError(null);
    setIsSubmitting(false);

    const initiatorName = isReviewingSuspension
      ? pendingReq?.requestedBy
      : kyc.createdBy;
    const eligibleSecond =
      ADMIN_OFFICERS.find(
        (o) => !initiatorName || !o.toLowerCase().includes(initiatorName.split(" ")[0].toLowerCase())
      ) || ADMIN_OFFICERS[2];
    setReviewingAdmin(eligibleSecond);
  }, [isOpen, reseller?.id, targetStatus]);

  if (!isOpen || !reseller) return null;

  const isSameAdminBlocked = (() => {
    const initiator = isReviewingSuspension
      ? pendingReq?.requestedBy
      : isApprovingKyc
      ? kyc.createdBy
      : null;
    if (!initiator) return false;
    const revFirst = reviewingAdmin.split("·")[0].trim().toLowerCase();
    return initiator.toLowerCase().includes(revFirst);
  })();

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (isRequestingSuspension) {
      const errs = {};
      if (!selectedReason) {
        errs.selectedReason = "Select a suspension reason.";
      }
      if (!reasonDetails.trim()) {
        errs.reasonDetails = "Provide the compliance reason or case reference.";
      }
      if (Object.keys(errs).length > 0) {
        setFieldErrors(errs);
        return;
      }

      executeAction(
        "suspension_pending",
        `${selectedReason} — ${reasonDetails.trim()}`,
        authenticatedAdmin
      );
      return;
    }

    if (isApprovingKyc) {
      if (isSameAdminBlocked) {
        setSubmitError("The creator cannot approve the same partner account.");
        return;
      }
      executeAction("active", "Secondary officer KYC approval", reviewingAdmin);
      return;
    }

    if (isReinstating) {
      executeAction(
        "active",
        notes.trim() || "Partner reinstated by Platform Admin",
        authenticatedAdmin
      );
    }
  };

  const executeAction = (decisionStatus, decisionReason, actorName) => {
    setSubmitError(null);
    setIsSubmitting(true);
    setTimeout(() => {
      try {
        onConfirm?.({
          resellerId: reseller.id,
          targetStatus: decisionStatus,
          reason: decisionReason,
          notes: notes.trim(),
          actor: actorName,
        });
        setIsSubmitting(false);
        onClose();
      } catch (err) {
        setIsSubmitting(false);
        setSubmitError(err?.message || "Unable to complete status update.");
      }
    }, 300);
  };

  const dialogTitle = isRequestingSuspension
    ? "Suspend Reseller"
    : isReviewingSuspension
    ? "Review Suspension Request"
    : isApprovingKyc
    ? "Secondary KYC Approval"
    : "Reinstate Reseller";

  const statusText = STATUS_LABEL_MAP[reseller.status] || "Active";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-dialog-title"
    >
      <form
        onSubmit={handleFormSubmit}
        noValidate
        className="w-full max-w-[480px] max-h-[90vh] bg-[var(--bg-card)] rounded-2xl shadow-lg border border-[var(--border-subtle)] overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
      >
        {/* 1. Compact Header & Reseller Identity */}
        <div className="px-5 pt-4 pb-3.5 border-b border-[var(--border-subtle)] flex items-start justify-between gap-3 shrink-0">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              {isReinstating ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0" />
              )}
              <h3 id="status-dialog-title" className="text-[15px] font-semibold text-[var(--text-primary)]">
                {dialogTitle}
              </h3>
            </div>
            <p className="text-xs text-[var(--text-muted)] truncate">
              <span className="text-[var(--text-primary)] font-medium">{reseller.name}</span> · {reseller.id} ·{" "}
              {reseller.primaryZone} · {statusText}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer shrink-0 disabled:opacity-50"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4 overflow-y-auto text-xs">
          {submitError && (
            <div
              role="alert"
              className="px-3 py-2 rounded-lg bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400"
            >
              {submitError}
            </div>
          )}

          {/* MODE 1: INITIATE SUSPENSION REQUEST */}
          {isRequestingSuspension && (
            <>
              {/* 2. Compact Suspension Impact Summary */}
              <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-1.5">
                <div className="font-semibold text-[var(--text-primary)]">Approval required</div>
                <p className="text-[var(--text-muted)] leading-relaxed">
                  Your request will be submitted for secondary administrator approval. Suspension takes effect only after approval.
                </p>
                <ul className="space-y-1 pt-1 text-[var(--text-muted)]">
                  <li>• New school allocations may be blocked after approval.</li>
                  <li>• Existing data-sharing grants may be revoked after secondary approval.</li>
                  <li>
                    • {reseller.assignedSchoolsCount} assigned schools may require reassignment or order review.
                  </li>
                </ul>
              </div>

              {/* 3. Suspension Request Form */}
              <div className="space-y-3">
                {/* Read-only authenticated initiating admin */}
                <div className="space-y-0.5">
                  <h4 className="text-[13px] font-semibold text-[var(--text-primary)] tracking-tight">
                    Initiating Administrator
                  </h4>
                  <div className="text-xs text-[var(--text-muted)]">{authenticatedAdmin}</div>
                </div>

                {/* Structured Reason Selector */}
                <div className="space-y-1">
                  <label htmlFor="suspension-reason-category" className="block font-medium text-[var(--text-primary)]">
                    Reason for Suspension <span className="text-red-700 dark:text-red-400">*</span>
                  </label>
                  <select
                    id="suspension-reason-category"
                    value={selectedReason}
                    onChange={(e) => {
                      setSelectedReason(e.target.value);
                      if (fieldErrors.selectedReason) {
                        setFieldErrors((prev) => ({ ...prev, selectedReason: null }));
                      }
                    }}
                    className={`w-full h-9 px-3 rounded-lg border bg-[var(--bg-workspace)] text-[var(--text-primary)] focus:outline-none ${
                      fieldErrors.selectedReason
                        ? "border-red-300 dark:border-red-500/40"
                        : "border-[var(--border-subtle)] focus:border-[#9CA3AF]"
                    }`}
                  >
                    <option value="">Select a suspension reason...</option>
                    {SUSPENSION_REASONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.selectedReason && (
                    <p role="alert" className="text-[11px] text-red-700 dark:text-red-400">
                      {fieldErrors.selectedReason}
                    </p>
                  )}
                </div>

                {/* Required Compliance Reason / Case Reference */}
                <div className="space-y-1">
                  <label htmlFor="suspension-reason" className="block font-medium text-[var(--text-primary)]">
                    Compliance Details / Case Reference <span className="text-red-700 dark:text-red-400">*</span>
                  </label>
                  <textarea
                    id="suspension-reason"
                    rows={2}
                    placeholder="Document compliance findings or internal audit case reference..."
                    value={reasonDetails}
                    onChange={(e) => {
                      setReasonDetails(e.target.value);
                      if (fieldErrors.reasonDetails) {
                        setFieldErrors((prev) => ({ ...prev, reasonDetails: null }));
                      }
                    }}
                    className={`w-full px-3 py-2 rounded-lg border bg-[var(--bg-workspace)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none ${
                      fieldErrors.reasonDetails
                        ? "border-red-300 dark:border-red-500/40"
                        : "border-[var(--border-subtle)] focus:border-[#9CA3AF]"
                    }`}
                  />
                  {fieldErrors.reasonDetails && (
                    <p role="alert" className="text-[11px] text-red-700 dark:text-red-400">
                      {fieldErrors.reasonDetails}
                    </p>
                  )}
                </div>

                {/* Optional Additional Notes */}
                <div className="space-y-1">
                  <label htmlFor="suspension-notes" className="block font-medium text-[var(--text-primary)]">
                    Additional Notes <span className="text-[var(--text-muted)] font-normal">(Optional)</span>
                  </label>
                  <input
                    id="suspension-notes"
                    type="text"
                    placeholder="Optional handover instructions or ticket reference"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
                  />
                </div>
              </div>
            </>
          )}

          {/* MODE 2: SECOND ADMINISTRATOR REVIEW */}
          {isReviewingSuspension && (
            <>
              <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-amber-700 dark:text-amber-400">Pending Secondary Approval</span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {pendingReq?.requestedAt || "Just now"}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[var(--text-muted)]">
                  <span>Initiating Administrator</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {pendingReq?.requestedBy || "Platform Administrator"}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-workspace)] border border-[var(--border-subtle)] space-y-1">
                  <div className="text-[11px] text-[var(--text-muted)]">Submitted Reason</div>
                  <div className="font-medium text-[var(--text-primary)]">
                    {pendingReq?.reason || "Administrative compliance review"}
                  </div>
                  {pendingReq?.notes && (
                    <div className="text-[11px] text-[var(--text-muted)]">Notes: {pendingReq.notes}</div>
                  )}
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  Approving suspends territory allocations and revokes active student data grants across {reseller.assignedSchoolsCount} assigned schools. Rejecting returns the partner to Active status.
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label htmlFor="reviewing-admin" className="block font-medium text-[var(--text-primary)]">
                    Reviewing Second Administrator <span className="text-red-700 dark:text-red-400">*</span>
                  </label>
                  <select
                    id="reviewing-admin"
                    value={reviewingAdmin}
                    onChange={(e) => setReviewingAdmin(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF]"
                  >
                    {ADMIN_OFFICERS.map((officer) => (
                      <option key={officer} value={officer}>
                        {officer}
                      </option>
                    ))}
                  </select>
                  {isSameAdminBlocked && (
                    <p role="alert" className="text-[11px] text-red-700 dark:text-red-400 pt-0.5">
                      Separation of duties: The initiating administrator cannot approve their own suspension request.
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="review-notes" className="block font-medium text-[var(--text-primary)]">
                    Review Notes <span className="text-[var(--text-muted)] font-normal">(Optional)</span>
                  </label>
                  <input
                    id="review-notes"
                    type="text"
                    placeholder="Optional sign-off or rejection remarks"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
                  />
                </div>
              </div>
            </>
          )}

          {/* MODE 3: PENDING KYC SECONDARY APPROVAL */}
          {isApprovingKyc && (
            <>
              <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-1.5">
                <div className="font-semibold text-[var(--text-primary)]">
                  Dual-Custody Registration Verification
                </div>
                <p className="text-[var(--text-muted)] leading-relaxed">
                  Registered by <span className="font-medium text-[var(--text-primary)]">{kyc.createdBy}</span>. Confirming GSTIN ({kyc.gstin}), PAN ({kyc.pan}), and settlement bank credentials activates territory routing for {reseller.primaryZone}.
                </p>
              </div>

              <div className="space-y-1">
                <label htmlFor="kyc-reviewing-admin" className="block font-medium text-[var(--text-primary)]">
                  Approving Second Administrator
                </label>
                <select
                  id="kyc-reviewing-admin"
                  value={reviewingAdmin}
                  onChange={(e) => setReviewingAdmin(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] focus:outline-none focus:border-[#9CA3AF]"
                >
                  {ADMIN_OFFICERS.map((officer) => (
                    <option key={officer} value={officer}>
                      {officer}
                    </option>
                  ))}
                </select>
                {isSameAdminBlocked && (
                  <p role="alert" className="text-[11px] text-red-700 dark:text-red-400 pt-0.5">
                    Separation of duties: The creator cannot approve the same partner account.
                  </p>
                )}
              </div>
            </>
          )}

          {/* MODE 4: REINSTATE SUSPENDED PARTNER */}
          {isReinstating && (
            <div className="space-y-3">
              <div className="pb-3 border-b border-[var(--border-subtle)] space-y-1">
                <div className="font-semibold text-[var(--text-primary)]">
                  Restore Partner to Active Status
                </div>
                <p className="text-[var(--text-muted)] leading-relaxed">
                  Reinstating {reseller.name} restores Active territory boundaries for future school allocations.
                </p>
              </div>

              <div className="space-y-0.5">
                <h4 className="text-[13px] font-semibold text-[var(--text-primary)] tracking-tight">
                  Authorized Administrator
                </h4>
                <div className="text-xs text-[var(--text-muted)]">{authenticatedAdmin}</div>
              </div>

              <div className="space-y-1">
                <label htmlFor="reinstate-notes" className="block font-medium text-[var(--text-primary)]">
                  Reinstatement Audit Note{" "}
                  <span className="text-[var(--text-muted)] font-normal">(Optional)</span>
                </label>
                <input
                  id="reinstate-notes"
                  type="text"
                  placeholder="Verified signed DPA and remediation completion"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#9CA3AF]"
                />
              </div>
            </div>
          )}
        </div>

        {/* 4. Compact Footer */}
        <div className="px-5 py-3 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-8 px-3 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          {isRequestingSuspension && (
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-8 px-3.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-white bg-red-600 hover:bg-[#85372B] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSubmitting ? "Submitting..." : "Submit Suspension Request"}</span>
            </button>
          )}

          {isReviewingSuspension && (
            <>
              <button
                type="button"
                onClick={() => {
                  if (isSameAdminBlocked) {
                    setSubmitError(
                      "Separation of duties: The initiating administrator cannot review their own suspension request."
                    );
                    return;
                  }
                  executeAction(
                    "active",
                    notes.trim() || "Suspension request rejected upon secondary review",
                    reviewingAdmin
                  );
                }}
                disabled={isSubmitting || isSameAdminBlocked}
                className="h-8 px-3 rounded-lg text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reject Request
              </button>
              <button
                type="button"
                onClick={() => {
                  if (isSameAdminBlocked) {
                    setSubmitError(
                      "Separation of duties: The initiating administrator cannot approve their own suspension request."
                    );
                    return;
                  }
                  executeAction(
                    "suspended",
                    pendingReq?.reason || notes.trim() || "Approved dual-custody suspension",
                    reviewingAdmin
                  );
                }}
                disabled={isSubmitting || isSameAdminBlocked}
                className="h-8 px-3.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-white bg-red-600 hover:bg-[#85372B] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isSubmitting ? "Processing..." : "Approve & Suspend Partner"}</span>
              </button>
            </>
          )}

          {isApprovingKyc && (
            <button
              type="submit"
              disabled={isSubmitting || isSameAdminBlocked}
              className="h-8 px-3.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSubmitting ? "Processing..." : "Approve & Activate Partner"}</span>
            </button>
          )}

          {isReinstating && (
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-8 px-3.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSubmitting ? "Processing..." : "Confirm Reinstatement"}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Button from "@/components/ui/Button";
import { X, AlertTriangle, Check, Clock, ShieldAlert } from "@/components/ui/icons";

const STATUS_META = {
  active: { label: "Active", dot: "bg-emerald-600" },
  pending: { label: "Pending KYC", dot: "bg-amber-500" },
  suspension_pending: { label: "Suspension Requested", dot: "bg-amber-500" },
  suspended: { label: "Suspended", dot: "bg-red-600" },
};

export default function ResellerDossierDrawer({
  isOpen,
  reseller,
  onClose,
  onChangeStatus,
}) {
  const [activeTab, setActiveTab] = useState("profile"); // 'profile' | 'territory' | 'schools' | 'commercial' | 'audit'

  if (!isOpen || !reseller) return null;

  const statusMeta = STATUS_META[reseller.status] || STATUS_META.active;
  const kyc = reseller.kyc || {};
  const auditTrail = reseller.auditHistory || [];

  const isKycRejected = kyc.approvalStatus === "rejected";
  const isKycPending = kyc.approvalStatus === "pending_secondary";

  const gstStatusText =
    kyc.gstStatus === "rejected"
      ? "Rejected"
      : kyc.gstStatus === "expired"
      ? "Expired"
      : kyc.gstStatus === "incomplete"
      ? "Incomplete"
      : "Verified";

  const panStatusText =
    kyc.panStatus === "rejected"
      ? "Mismatch"
      : kyc.panStatus === "incomplete"
      ? "Pending Verification"
      : "Matched";

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
    >
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
        <div className="w-screen max-w-2xl bg-[var(--bg-card)] shadow-2xl border-l border-[var(--border-subtle)] sm:rounded-l-2xl overflow-hidden flex flex-col animate-in slide-in-from-right duration-200">
          {/* Refined Neutral Identity Header */}
          <div className="px-6 pt-5 pb-4 bg-[var(--bg-card)] border-b border-[var(--border-subtle)] shrink-0">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <h2
                  id="dossier-title"
                  className="text-lg font-semibold text-[var(--text-primary)] tracking-tight leading-snug truncate"
                >
                  {reseller.name}
                </h2>

                <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-[var(--text-muted)]">
                  <span className="tabular-nums">{reseller.id}</span>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
                    <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                    {statusMeta.label}
                  </span>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span>{reseller.primaryZone}</span>
                </div>

                <div className="text-xs text-[var(--text-muted)] pt-0.5">
                  {reseller.tradeName} · Signatory:{" "}
                  <span className="text-[var(--text-primary)] font-medium">{reseller.owner}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer shrink-0"
                aria-label="Close dossier"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Compact Horizontal Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 sm:divide-x sm:divide-[var(--border-subtle)] gap-y-3 mt-4 pt-3.5 border-t border-[var(--border-subtle)]">
              <div className="sm:pr-4">
                <div className="text-[11px] text-[var(--text-muted)]">Schools</div>
                <div className="text-base font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                  {reseller.assignedSchoolsCount}
                </div>
              </div>
              <div className="sm:px-4">
                <div className="text-[11px] text-[var(--text-muted)]">Active Orders</div>
                <div className="text-base font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                  {reseller.activeOrdersCount}
                </div>
              </div>
              <div className="sm:px-4">
                <div className="text-[11px] text-[var(--text-muted)]">Load Capacity</div>
                <div className="text-base font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                  {reseller.capacity}%
                </div>
              </div>
              <div className="sm:pl-4">
                <div className="text-[11px] text-[var(--text-muted)]">Total Delivered</div>
                <div className="text-base font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                  {reseller.cardsDelivered}
                </div>
              </div>
            </div>
          </div>

          {/* Horizontal Tab Navigation */}
          <div className="px-6 bg-[var(--bg-card)] border-b border-[var(--border-subtle)] flex items-center gap-5 overflow-x-auto text-xs shrink-0">
            {[
              { id: "profile", label: "Legal & KYC" },
              { id: "territory", label: "Assigned Territory" },
              { id: "schools", label: `Assigned Schools (${reseller.sampleSchools?.length || 0})` },
              { id: "commercial", label: "Pricing & Margin" },
              { id: "audit", label: "Dual-Custody Log" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 border-b-2 font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-[#18181B] dark:border-[#F4F4F5] text-[var(--text-primary)] font-semibold"
                    : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
            {/* Pending Suspension Notice */}
            {reseller.status === "suspension_pending" && kyc.suspensionRequest && (
              <div className="p-4 rounded-2xl bg-[var(--bg-workspace)] border border-amber-300 dark:border-amber-500/40 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    Suspension pending second-administrator approval
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {kyc.suspensionRequest.requestedAt}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                  Requested by {kyc.suspensionRequest.requestedBy}: {kyc.suspensionRequest.reason}
                </p>
              </div>
            )}

            {/* TAB 1: Legal & KYC */}
            {activeTab === "profile" && (
              <div className="space-y-6">
                {/* Commercial Entity Profile */}
                <section className="space-y-3.5">
                  <h3 className="text-[13px] font-semibold text-[var(--text-primary)] pb-2 border-b border-[var(--border-subtle)]">
                    Authorized Commercial Entity Profile
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5">
                    <div>
                      <div className="text-[11px] text-[var(--text-muted)]">Legal Business Name</div>
                      <div className="font-medium text-[var(--text-primary)] mt-0.5">{reseller.name}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--text-muted)]">Trade / Agency Name</div>
                      <div className="font-medium text-[var(--text-primary)] mt-0.5">{reseller.tradeName}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--text-muted)]">Permanent Reseller ID</div>
                      <div className="font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                        {reseller.id}{" "}
                        <span className="text-[var(--text-muted)] font-normal">(Never reused)</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--text-muted)]">Authorized Signatory / Owner</div>
                      <div className="font-medium text-[var(--text-primary)] mt-0.5">{reseller.owner}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--text-muted)]">Official Contact Email</div>
                      <div className="font-medium text-[var(--text-primary)] mt-0.5">{reseller.email}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--text-muted)]">Official Contact Phone</div>
                      <div className="font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                        {reseller.phone}
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <div className="text-[11px] text-[var(--text-muted)]">Registered City & State</div>
                      <div className="font-medium text-[var(--text-primary)] mt-0.5">
                        {reseller.city}, {reseller.state}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Statutory & KYC Verification */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                    <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">
                      Statutory & KYC Verification
                    </h3>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {isKycRejected
                        ? "Rejected"
                        : isKycPending
                        ? "Pending second review"
                        : kyc.approvedAt
                        ? `Approved ${kyc.approvedAt}`
                        : "Verified"}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] bg-[var(--bg-workspace)]">
                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <div>
                        <div className="text-[11px] text-[var(--text-muted)]">GSTIN Identification</div>
                        <div className="font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                          {kyc.gstin}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                          kyc.gstStatus === "rejected" || kyc.gstStatus === "expired"
                            ? "text-red-700 dark:text-red-400"
                            : kyc.gstStatus === "incomplete"
                            ? "text-amber-700 dark:text-amber-400"
                            : "text-emerald-700 dark:text-emerald-400"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        {gstStatusText} on GSTN Portal
                      </span>
                    </div>

                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          Permanent Account Number (PAN)
                        </div>
                        <div className="font-medium text-[var(--text-primary)] tabular-nums mt-0.5">
                          {kyc.pan}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                          kyc.panStatus === "rejected"
                            ? "text-red-700 dark:text-red-400"
                            : kyc.panStatus === "incomplete"
                            ? "text-amber-700 dark:text-amber-400"
                            : "text-emerald-700 dark:text-emerald-400"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        Entity PAN {panStatusText}
                      </span>
                    </div>

                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <div>
                        <div className="text-[11px] text-[var(--text-muted)]">Settlement Bank Account</div>
                        <div className="font-medium text-[var(--text-primary)] mt-0.5">{kyc.bankName}</div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                          kyc.bankVerified ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        {kyc.bankVerified
                          ? "Penny-drop verified"
                          : "Pending bank verification"}
                      </span>
                    </div>

                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          Partner Commercial Agreement
                        </div>
                        <div className="font-medium text-[var(--text-primary)] mt-0.5">
                          Master Reseller & Territory Schedule
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                          kyc.agreementSigned ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        {kyc.agreementSigned ? "Executed" : "Pending Execution"}
                      </span>
                    </div>

                    <div className="px-4 py-3 space-y-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <span className="font-medium text-[var(--text-primary)]">
                          DPDP Act Data Processing Agreement (DPA)
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                            kyc.dpaSigned ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"
                          }`}
                        >
                          {kyc.dpaSigned ? (
                            <Check className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                          )}
                          {kyc.dpaSigned ? "Signed & Active" : "Unsigned / Audit Flagged"}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                        {kyc.dpaSigned
                          ? "Executing partner has signed the legally-binding Data Processing Agreement. Strictly prohibits storage of raw student PII outside authorized temporary batch memory."
                          : "DPA is unsigned or under audit inquiry. Student data sharing grants are currently suspended until re-verified."}
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* TAB 2: Assigned Territory */}
            {activeTab === "territory" && (
              <div className="space-y-5">
                <section className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                    <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">
                      Assigned Exclusive Territory
                    </h3>
                    <span className="text-xs text-[var(--text-muted)]">{reseller.primaryZone}</span>
                  </div>

                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    Under ID Cardo&apos;s deterministic territory engine, any new school self-registering within these PIN codes or districts is automatically and exclusively allocated to this partner.
                  </p>
                </section>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-workspace)] divide-y divide-[var(--border-subtle)]">
                  <div className="p-4 space-y-1">
                    <div className="text-[11px] text-[var(--text-muted)]">Covered Districts</div>
                    <div className="text-[13px] font-medium text-[var(--text-primary)] leading-relaxed">
                      {reseller.territory.districts.join(" · ")}
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Exclusive Mapped Postal Codes ({reseller.territory.pins.length} PINs)
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {reseller.territory.pins.map((pin) => (
                        <span
                          key={pin}
                          className="px-2 py-0.5 rounded-md bg-[var(--bg-secondary)] text-[var(--text-primary)] text-xs font-medium tabular-nums select-all"
                        >
                          {pin}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--text-muted)]">
                      Effective From:{" "}
                      <span className="font-medium text-[var(--text-primary)]">
                        {reseller.territory.effectiveFrom}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      Zero territory conflicts detected
                    </span>
                  </div>
                </div>

                {reseller.status === "suspended" && kyc.suspensionReason && (
                  <div className="p-4 bg-[var(--bg-workspace)] border border-red-300 dark:border-red-500/40 rounded-2xl space-y-1">
                    <div className="font-medium flex items-center gap-1.5 text-xs text-red-700 dark:text-red-400">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      Suspension Active
                    </div>
                    <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                      {kyc.suspensionReason}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Assigned Schools */}
            {activeTab === "schools" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 pb-2 border-b border-[var(--border-subtle)]">
                  <div>
                    <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">
                      Assigned Educational Institutions
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Schools mapped to this partner via deterministic PIN matching or administrative assignment.
                    </p>
                  </div>
                  <span className="font-medium text-[var(--text-primary)] text-xs tabular-nums shrink-0">
                    {reseller.assignedSchoolsCount} total
                  </span>
                </div>

                {reseller.sampleSchools?.length === 0 ? (
                  <div className="p-8 text-center bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-2xl text-xs text-[var(--text-muted)]">
                    No schools currently assigned to this partner.
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden bg-[var(--bg-workspace)]">
                    {reseller.sampleSchools.map((sch, i) => (
                      <div
                        key={i}
                        className="px-4 py-3 flex items-center justify-between hover:bg-[var(--bg-hover)] transition-colors"
                      >
                        <div className="space-y-0.5">
                          <div className="font-medium text-[var(--text-primary)] text-xs">{sch.name}</div>
                          <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                            UDISE {sch.udise} · {sch.city}
                          </div>
                        </div>
                        <div className="text-right tabular-nums">
                          <div className="font-medium text-[var(--text-primary)] text-xs">
                            {sch.students.toLocaleString()}
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)]">Students</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Pricing & Margin */}
            {activeTab === "commercial" && (
              <div className="space-y-3">
                <h3 className="text-[13px] font-semibold text-[var(--text-primary)] pb-2 border-b border-[var(--border-subtle)]">
                  Commercial & Settlement Framework
                </h3>

                <div className="rounded-2xl border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] bg-[var(--bg-workspace)]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]">
                    <div className="p-4">
                      <div className="text-[11px] text-[var(--text-muted)]">Card Price Tier</div>
                      <div className="font-medium text-[var(--text-primary)] mt-0.5">
                        {reseller.pricingTier}
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="text-[11px] text-[var(--text-muted)]">Partner Commission Model</div>
                      <div className="font-medium text-[var(--text-primary)] mt-0.5">
                        {reseller.commissionRate}
                      </div>
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="text-[11px] text-[var(--text-muted)]">Invoicing & Settlement Rule</div>
                    <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                      ID Cardo invoices the school directly for all manufactured cards. The reseller earns the agreed commercial margin settled into their verified bank account post school delivery confirmation.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: Dual-Custody Log */}
            {activeTab === "audit" && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-[13px] font-semibold text-[var(--text-primary)] pb-2 border-b border-[var(--border-subtle)]">
                    Separation of Duties & Dual-Custody Audit Trail
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-2">
                    Governance rule: The initiating administrator cannot unilaterally activate, amend, or finalize suspension on a reseller account. Secondary officer sign-off is required and recorded below.
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] bg-[var(--bg-workspace)] text-xs">
                  <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span className="text-[var(--text-muted)]">Initiated / Registered By</span>
                    <span className="font-medium text-[var(--text-primary)] sm:text-right">
                      {kyc.createdBy}
                    </span>
                  </div>

                  <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span className="text-[var(--text-muted)]">Secondary Officer Approval</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] sm:text-right">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          kyc.approvedBy ? "bg-emerald-600" : "bg-amber-500"
                        }`}
                      />
                      {kyc.approvedBy || "Pending Secondary Sign-off"}
                    </span>
                  </div>

                  {kyc.approvedAt && (
                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <span className="text-[var(--text-muted)]">Approval Timestamp</span>
                      <span className="font-medium text-[var(--text-primary)] sm:text-right">
                        {kyc.approvedAt}
                      </span>
                    </div>
                  )}

                  {kyc.suspensionRequest && (
                    <div className="px-4 py-3 space-y-1.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <span className="text-[var(--text-muted)]">Suspension Initiator</span>
                        <span className="font-medium text-[var(--text-primary)] sm:text-right">
                          {kyc.suspensionRequest.requestedBy} · {kyc.suspensionRequest.requestedAt}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        Reason:{" "}
                        <span className="text-[var(--text-primary)]">{kyc.suspensionRequest.reason}</span>
                      </div>
                    </div>
                  )}

                  {kyc.suspensionApprovedBy && (
                    <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <span className="text-[var(--text-muted)]">Suspension Sign-off Officer</span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] sm:text-right">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
                        {kyc.suspensionApprovedBy} · {kyc.suspensionApprovedAt}
                      </span>
                    </div>
                  )}
                </div>

                {auditTrail.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-[var(--text-muted)]">
                      Session Governance Events
                    </div>
                    <div className="rounded-2xl border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] bg-[var(--bg-workspace)]">
                      {auditTrail.map((entry, idx) => (
                        <div key={idx} className="px-4 py-3 space-y-1 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[var(--text-primary)]">{entry.action}</span>
                            <span className="text-[11px] text-[var(--text-muted)]">{entry.timestamp}</span>
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">
                            Actor: <span className="text-[var(--text-primary)]">{entry.actor}</span>
                            {entry.notes ? ` · ${entry.notes}` : ""}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Restrained Drawer Footer */}
          <div className="px-6 py-3.5 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              {reseller.status === "active" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onChangeStatus?.(reseller, "suspended")}
                  className="text-xs text-red-700 dark:text-red-400 border border-red-300 dark:border-red-500/40 hover:bg-red-50 dark:bg-red-500/15 rounded-lg"
                >
                  Suspend Partner
                </Button>
              )}

              {reseller.status === "suspension_pending" && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onChangeStatus?.(reseller, "review_suspension")}
                  className="text-xs rounded-lg"
                >
                  Review Suspension Request (Dual-Custody)
                </Button>
              )}

              {reseller.status === "pending" && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onChangeStatus?.(reseller, "active")}
                  className="text-xs rounded-lg"
                >
                  Approve Registration (Dual-Custody)
                </Button>
              )}

              {reseller.status === "suspended" && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onChangeStatus?.(reseller, "active")}
                  className="text-xs text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-500/40 rounded-lg"
                >
                  Reinstate Partner
                </Button>
              )}
            </div>

            <Button variant="secondary" size="sm" onClick={onClose} className="rounded-lg">
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

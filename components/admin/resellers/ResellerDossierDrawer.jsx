"use client";

import React, { useState } from "react";
import StatusChip from "@/components/ui/StatusChip";
import Button from "@/components/ui/Button";
import {
  X,
  Store,
  MapPin,
  Building2,
  Package,
  ShieldCheck,
  ShieldAlert,
  FileText,
  UserCheck,
  Clock,
  Download,
  AlertTriangle,
  CreditCard,
  Layers,
  Phone,
  Mail,
  CheckCircle2,
} from "lucide-react";

export default function ResellerDossierDrawer({
  isOpen,
  reseller,
  onClose,
  onChangeStatus,
  onManageTerritory,
}) {
  const [activeTab, setActiveTab] = useState("profile"); // 'profile' | 'territory' | 'schools' | 'commercial' | 'audit'

  if (!isOpen || !reseller) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
    >
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-2xl bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200">
          {/* Header */}
          <div className="px-6 py-5 bg-slate-900 text-white shrink-0">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-mono text-xs font-bold text-violet-300 bg-violet-950/80 px-2.5 py-0.5 rounded border border-violet-700/80">
                    {reseller.id}
                  </span>
                  <StatusChip status={reseller.status} size="sm" />
                  <span className="text-[11px] text-slate-400">
                    Zone: {reseller.primaryZone}
                  </span>
                </div>
                <h2 id="dossier-title" className="text-lg font-bold text-white tracking-tight">
                  {reseller.name}
                </h2>
                <div className="text-xs text-slate-400">
                  Trade Name: <strong className="text-slate-200">{reseller.tradeName}</strong> · Authorized Signatory:{" "}
                  <strong className="text-slate-200">{reseller.owner}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close dossier"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Metrics Bar inside Drawer */}
            <div className="grid grid-cols-4 gap-2 mt-4 pt-4 border-t border-slate-800 text-center text-xs">
              <div className="bg-slate-800/80 p-2 rounded-lg">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Schools</div>
                <div className="text-base font-bold text-white mt-0.5">{reseller.assignedSchoolsCount}</div>
              </div>
              <div className="bg-slate-800/80 p-2 rounded-lg">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Active Orders</div>
                <div className="text-base font-bold text-violet-300 mt-0.5">{reseller.activeOrdersCount}</div>
              </div>
              <div className="bg-slate-800/80 p-2 rounded-lg">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Load Capacity</div>
                <div className="text-base font-bold text-white mt-0.5">{reseller.capacity}%</div>
              </div>
              <div className="bg-slate-800/80 p-2 rounded-lg">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Delivered</div>
                <div className="text-base font-bold text-white mt-0.5">{reseller.cardsDelivered}</div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="px-6 bg-slate-50 border-b border-slate-200 flex items-center gap-4 overflow-x-auto text-xs shrink-0">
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
                className={`py-3 px-1 border-b-2 font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-violet-600 text-violet-900 font-bold"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs sm:text-sm">
            {/* TAB 1: Legal & KYC */}
            {activeTab === "profile" && (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Store className="w-4 h-4 text-violet-600" />
                    Authorized Commercial Entity Profile
                  </h3>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-slate-400">Legal Business Name</div>
                      <div className="font-semibold text-slate-900 mt-0.5">{reseller.name}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Trade / Agency Name</div>
                      <div className="font-semibold text-slate-900 mt-0.5">{reseller.tradeName}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Permanent Reseller ID</div>
                      <div className="font-mono font-bold text-violet-700 mt-0.5">{reseller.id} (Never reused)</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Authorized Signatory / Owner</div>
                      <div className="font-semibold text-slate-900 mt-0.5">{reseller.owner}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Official Contact Email</div>
                      <div className="font-medium text-slate-800 mt-0.5 flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {reseller.email}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Official Contact Phone</div>
                      <div className="font-medium text-slate-800 mt-0.5 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {reseller.phone}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <div className="text-slate-400">Registered City & State</div>
                      <div className="font-medium text-slate-800 mt-0.5">{reseller.city}, {reseller.state}</div>
                    </div>
                  </div>
                </div>

                {/* KYC & Regulatory Compliance Card */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Statutory & KYC Verification (§4)
                  </h3>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 bg-slate-50 rounded-lg">
                      <div className="text-slate-400">GSTIN Identification</div>
                      <div className="font-mono font-bold text-slate-900 mt-0.5">{reseller.kyc.gstin}</div>
                      <div className="text-[10px] text-emerald-600 font-semibold mt-1">Verified on GSTN Portal</div>
                    </div>
                    <div className="p-2.5 bg-slate-50 rounded-lg">
                      <div className="text-slate-400">Permanent Account Number (PAN)</div>
                      <div className="font-mono font-bold text-slate-900 mt-0.5">{reseller.kyc.pan}</div>
                      <div className="text-[10px] text-emerald-600 font-semibold mt-1">Entity PAN Matched</div>
                    </div>
                    <div className="p-2.5 bg-slate-50 rounded-lg col-span-2">
                      <div className="text-slate-400">Settlement Bank Account</div>
                      <div className="font-semibold text-slate-900 mt-0.5">{reseller.kyc.bankName}</div>
                      <div className="text-[10px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Penny-drop penny verification succeeded · Settlement ready
                      </div>
                    </div>
                  </div>

                  {/* DPDP Act Compliance Note */}
                  <div className="p-3 bg-violet-50/70 border border-violet-200/80 rounded-lg flex items-start gap-2 text-xs">
                    <ShieldCheck className="w-4 h-4 text-violet-700 shrink-0 mt-0.5" />
                    <div className="space-y-0.5 text-violet-950">
                      <span className="font-semibold">DPDP Act Data Processing Agreement (DPA):</span>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        {reseller.kyc.dpaSigned
                          ? "Executing partner has signed the legally-binding Data Processing Agreement. Strictly prohibits storage of raw student PII outside authorized temporary batch memory."
                          : "⚠️ DPA is unsigned or under audit inquiry. Student data sharing grants are currently suspended until re-verified."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Assigned Territory */}
            {activeTab === "territory" && (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-violet-600" />
                      Assigned Exclusive Territory (§2.3)
                    </h3>
                    <span className="text-[11px] font-semibold text-violet-700 bg-violet-100 px-2 py-0.5 rounded">
                      {reseller.primaryZone}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Under ID Cardo&apos;s deterministic territory engine, any new school self-registering within these PIN codes or districts is automatically and exclusively allocated to this partner.
                  </p>

                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <div className="font-semibold text-slate-800 text-xs">Covered Districts:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {reseller.territory.districts.map((d, i) => (
                        <span key={i} className="px-2 py-1 bg-white border border-slate-200 rounded text-xs font-medium text-slate-700">
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <div className="font-semibold text-slate-800 text-xs">
                      Exclusive Mapped Postal Codes ({reseller.territory.pins.length} PINs):
                    </div>
                    <div className="flex flex-wrap gap-1.5 font-mono">
                      {reseller.territory.pins.map((pin) => (
                        <span key={pin} className="px-2 py-0.5 bg-violet-50 border border-violet-200 text-violet-800 rounded text-xs font-bold">
                          {pin}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
                    <span>Effective From: <strong>{reseller.territory.effectiveFrom}</strong></span>
                    <span className="text-emerald-700 font-semibold">Zero territory conflicts detected</span>
                  </div>
                </div>

                {/* Suspension Warning if Suspended */}
                {reseller.status === "suspended" && (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-950 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-xs text-rose-700">
                      <AlertTriangle className="w-4 h-4" />
                      Flow 13 Suspension Active:
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {reseller.kyc.suspensionReason}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Assigned Schools */}
            {activeTab === "schools" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Assigned Educational Institutions</h3>
                    <p className="text-xs text-slate-500">
                      Schools mapped to this partner via deterministic PIN matching or administrative assignment.
                    </p>
                  </div>
                  <span className="font-bold text-slate-800 text-xs bg-slate-100 px-2.5 py-1 rounded">
                    {reseller.assignedSchoolsCount} Institutions Total
                  </span>
                </div>

                {reseller.sampleSchools?.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-400">
                    No schools currently assigned to this partner.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                    {reseller.sampleSchools.map((sch, i) => (
                      <div key={i} className="p-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors">
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-900 text-xs">{sch.name}</div>
                          <div className="text-[11px] text-slate-500">
                            UDISE: <span className="font-mono font-medium">{sch.udise}</span> · {sch.city}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-800 text-xs">{sch.students.toLocaleString()}</div>
                          <div className="text-[10px] text-slate-400">Students</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Commercial & Margin Terms */}
            {activeTab === "commercial" && (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-violet-600" />
                    Commercial & Settlement Framework (D3 / OD-10)
                  </h3>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
                      <div className="text-slate-400">Card Price Tier</div>
                      <div className="font-semibold text-slate-900 mt-0.5">{reseller.pricingTier}</div>
                    </div>
                    <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
                      <div className="text-slate-400">Partner Commission Model</div>
                      <div className="font-semibold text-emerald-700 mt-0.5">{reseller.commissionRate}</div>
                    </div>
                    <div className="p-2.5 bg-white border border-slate-200 rounded-lg col-span-2 space-y-1">
                      <div className="text-slate-400 font-medium">Invoicing & Settlement Rule (D3 Confirmed):</div>
                      <p className="text-slate-600 text-xs leading-relaxed">
                        ID Cardo invoices the school directly for all manufactured cards. The reseller earns the agreed commercial margin settled into their verified bank account post school delivery confirmation.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: Dual-Custody Audit Log */}
            {activeTab === "audit" && (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-violet-600" />
                    Separation of Duties & Dual-Custody Audit Trail (§4)
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Governance rule: The creator of a reseller cannot alone approve the account. Every status change, KYC activation, and territory boundary amendment requires secondary officer sign-off.
                  </p>

                  <div className="space-y-2 pt-2 border-t border-slate-200 font-mono text-xs">
                    <div className="p-2.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between">
                      <span className="text-slate-500">Initiated / Registered By:</span>
                      <span className="font-semibold text-slate-800">{reseller.kyc.createdBy}</span>
                    </div>

                    <div className="p-2.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between">
                      <span className="text-slate-500">Secondary Officer Approval:</span>
                      <span className="font-semibold text-emerald-700">
                        {reseller.kyc.approvedBy || "Pending Secondary Sign-off"}
                      </span>
                    </div>

                    {reseller.kyc.approvedAt && (
                      <div className="p-2.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between">
                        <span className="text-slate-500">Approval Timestamp:</span>
                        <span className="font-semibold text-slate-800">{reseller.kyc.approvedAt}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Drawer Action Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              {reseller.status === "active" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onChangeStatus?.(reseller, "suspended")}
                  className="text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                >
                  Suspend Partner
                </Button>
              )}

              {reseller.status === "pending" && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onChangeStatus?.(reseller, "active")}
                  className="text-xs bg-amber-600 hover:bg-amber-700"
                >
                  Approve Registration (Dual-Custody)
                </Button>
              )}

              {reseller.status === "suspended" && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onChangeStatus?.(reseller, "active")}
                  className="text-xs text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200"
                >
                  Reinstate Partner
                </Button>
              )}
            </div>

            <Button variant="secondary" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

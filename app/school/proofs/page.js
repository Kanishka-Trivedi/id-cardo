"use client";

import { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import schoolService from "@/services/schoolService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Eye,
  ShieldAlert,
  Lock,
  Layers,
  Printer,
  Download,
  QrCode,
  Sparkles,
} from "lucide-react";

export default function ProofApprovalsPage() {
  const { workflowState, advanceOrderStage } = useWorkflow();
  const [proofs, setProofs] = useState([]);
  const [selectedProof, setSelectedProof] = useState(null);
  const [cardSide, setCardSide] = useState("front"); // "front" or "back"
  const [showSignoffModal, setShowSignoffModal] = useState(false);
  const [signoffAcknowledged, setSignoffAcknowledged] = useState(false);
  const [successToast, setSuccessToast] = useState("");

  useEffect(() => {
    schoolService.getProofs().then((data) => {
      const wfProofOrders = (workflowState?.orders || [])
        .filter((o) => o.currentStageKey === "proof_approved")
        .filter((o) => !data.some((p) => p.orderId === o.id))
        .map((o) => ({
          id: o.proofId || `PRF-${o.id.slice(-4)}`,
          orderId: o.id,
          batchName: o.orderName,
          resellerName: o.resellerName,
          templateName: o.templateName,
          totalCards: o.studentCount || 1,
          dimensions: "85.60 × 53.98 mm (CR80)",
          status: "pending_approval",
          submittedAt: o.createdAt || "Just now",
          isWorkflowVirtual: true,
        }));
      const merged =
        workflowState?.scenario !== "existing_school"
          ? wfProofOrders
          : [...wfProofOrders, ...data];
      setProofs(merged);
      if (merged.length > 0) setSelectedProof(merged[0]);
    });
  }, [workflowState?.orders, workflowState?.scenario]);

  const handleApproveProof = () => {
    if (!selectedProof) return;
    const principalLabel =
      workflowState?.schoolOnboardingDraft?.principalName || "Dr. Sunita Rao";

    if (selectedProof.isWorkflowVirtual) {
      advanceOrderStage(
        selectedProof.orderId,
        "prepress_validated",
        `${principalLabel} (School Admin)`,
        `Signed off digital proof ${selectedProof.id}; snapshot frozen and released directly to Manufacturing Plant`
      );
      const updated = { ...selectedProof, status: "approved" };
      setProofs((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setSelectedProof(updated);
      setShowSignoffModal(false);
      setSuccessToast(
        `Digital proof ${updated.id} signed off! Batch dispatched to Manufacturing Plant pre-press queue.`
      );
      setTimeout(() => setSuccessToast(""), 4000);
      return;
    }

    schoolService.approveProof(selectedProof.id).then((updated) => {
      const targetOrd =
        (workflowState.orders || []).find((o) => o.id === updated.orderId || o.currentStageKey === "proof_approved") ||
        null;
      if (targetOrd) {
        advanceOrderStage(
          targetOrd.id,
          "prepress_validated",
          `${principalLabel} (School Admin)`,
          `Signed off digital proof ${updated.id}; snapshot frozen and released directly to Manufacturing Plant`
        );
      }
      setProofs((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      setSelectedProof(updated);
      setShowSignoffModal(false);
      setSuccessToast(
        `Digital proof ${updated.id} signed off! Batch dispatched to Okhla Manufacturing Plant.`
      );
      setTimeout(() => setSuccessToast(""), 4000);
    });
  };

  return (
    <AppShell role="school">
      <PageContainer
        title="Templates & Proof Approvals"
        subtitle="Review 1:1 scale digital proofs with watermarks, bleed lines, and statutory production freeze sign-off."
      >
        {successToast && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* STATUTORY PRODUCTION FREEZE WARNING */}
        <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-xl shadow-xs">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <strong className="font-semibold">
                Production Snapshot Freeze:
              </strong>{" "}
              Digital proof authorization by the Head of Institution is a legally
              binding print sign-off. Approving this proof freezes all student
              records in this batch. Any subsequent student corrections will not
              alter the print run and will require a paid reprint batch.
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* PROOF LIST & CATALOG */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                Pre-Press Proofs Queue ({proofs.length})
              </h3>

              <div className="space-y-2">
                {proofs.map((proof) => {
                  const isSelected = selectedProof?.id === proof.id;
                  const isApproved = proof.status === "approved";

                  return (
                    <div
                      key={proof.id}
                      onClick={() => setSelectedProof(proof)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? "border-blue-500 bg-blue-50/50 ring-2 ring-blue-100"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="font-mono text-[10px] text-slate-400">
                            {proof.id}
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 mt-0.5">
                            {proof.templateName}
                          </h4>
                          <span className="text-[11px] text-slate-500">
                            {proof.cohort} • {proof.cardQuantity} Cards
                          </span>
                        </div>
                        <StatusChip
                          status={isApproved ? "approved" : "pending"}
                          label={isApproved ? "Approved" : "Pending Sign-off"}
                        />
                      </div>

                      <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between">
                        <span>Reseller: Apex ID</span>
                        <span>{proof.dimensions}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* TEMPLATE SPECS */}
            {selectedProof && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs text-xs space-y-2">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-blue-600" />
                  Pre-Press Physical Specs
                </h4>
                <div className="text-slate-600 space-y-1">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span>Card Format:</span>
                    <strong className="font-mono">{selectedProof.dimensions}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span>Substrate:</span>
                    <strong className="font-mono">Gloss PVC (Solid Core)</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span>Resolution:</span>
                    <strong className="font-mono">300 DPI CMYK Thermal</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Security Overlay:</span>
                    <strong className="text-blue-700">Holomark Foil + Dynamic QR</strong>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* S-18 HIGH-FIDELITY WATERMARKED CR80 PREVIEWER */}
          <div className="lg:col-span-2">
            {selectedProof ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col items-center">
                {/* TOOLBAR */}
                <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      View Side:
                    </span>
                    <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                      <button
                        onClick={() => setCardSide("front")}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                          cardSide === "front"
                            ? "bg-white text-blue-600 shadow-xs"
                            : "text-slate-600"
                        }`}
                      >
                        Card Front
                      </button>
                      <button
                        onClick={() => setCardSide("back")}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                          cardSide === "back"
                            ? "bg-white text-blue-600 shadow-xs"
                            : "text-slate-600"
                        }`}
                      >
                        Card Back
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedProof.status === "approved" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Signed off by Dr. Sunita Rao (Principal)
                      </span>
                    ) : (
                      <button
                        onClick={() => setShowSignoffModal(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shadow-xs transition-colors"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Sign-off & Freeze for Print Run
                      </button>
                    )}
                  </div>
                </div>

                {/* THE VIRTUAL CR80 PLASTIC CARD (Front / Back) */}
                <div className="relative w-full max-w-md aspect-[1.586/1] bg-linear-to-br from-blue-700 to-indigo-900 rounded-2xl shadow-2xl p-5 text-white overflow-hidden border-2 border-slate-800">
                  {/* WATERMARK OVERLAY */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <span className="text-3xl font-black text-white/15 rotate-[-25deg] uppercase tracking-widest select-none">
                      DIGITAL PROOF • NOT FOR ISSUE
                    </span>
                  </div>

                  {/* 3mm PRINT BLEED GUIDE LINES */}
                  <div className="absolute inset-2 border border-dashed border-white/20 rounded-xl pointer-events-none" />

                  {cardSide === "front" ? (
                    /* CARD FRONT */
                    <div className="relative z-10 h-full flex flex-col justify-between">
                      {/* HEADER */}
                      <div className="flex items-center justify-between border-b border-white/20 pb-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-blue-900 font-black text-xs shadow-xs">
                            DPS
                          </div>
                          <div>
                            <div className="text-xs font-bold tracking-tight">
                              DELHI PUBLIC SCHOOL
                            </div>
                            <div className="text-[9px] text-blue-200">
                              R.K. PURAM, NEW DELHI • CBSE 2730017
                            </div>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono bg-blue-500/30 px-1.5 py-0.5 rounded border border-white/20">
                          2026-27
                        </span>
                      </div>

                      {/* BODY WITH STUDENT PHOTO & DETAILS */}
                      <div className="flex items-center gap-4 my-auto">
                        <div className="w-20 h-24 bg-slate-100 rounded-lg overflow-hidden border-2 border-white/80 shrink-0 shadow-md">
                          <img
                            src="https://images.unsplash.com/photo-1544717305-2782549b5136?w=300&h=400&fit=crop"
                            alt="Student Proof"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="space-y-1 text-xs">
                          <div>
                            <div className="text-[10px] text-blue-200 uppercase tracking-wider font-semibold">
                              Student Name
                            </div>
                            <div className="font-bold text-sm">
                              AARAV SHARMA
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[11px]">
                            <div>
                              <span className="text-blue-200 block text-[9px]">
                                Class & Sec
                              </span>
                              <strong className="font-semibold">6 - A</strong>
                            </div>
                            <div>
                              <span className="text-blue-200 block text-[9px]">
                                Roll No
                              </span>
                              <strong className="font-mono">01</strong>
                            </div>
                            <div>
                              <span className="text-blue-200 block text-[9px]">
                                Admission No
                              </span>
                              <strong className="font-mono">ICR-2026-9041</strong>
                            </div>
                            <div>
                              <span className="text-blue-200 block text-[9px]">
                                Blood Group
                              </span>
                              <strong className="font-mono text-red-300">
                                O+
                              </strong>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* FOOTER */}
                      <div className="flex items-center justify-between pt-2 border-t border-white/20 text-[9px] text-blue-200">
                        <span>Emergency: +91 98110 12345</span>
                        <span className="font-mono">DPS/RKP/SEC-6A/01</span>
                      </div>
                    </div>
                  ) : (
                    /* CARD BACK */
                    <div className="relative z-10 h-full flex flex-col justify-between bg-white text-slate-800 -m-5 p-5 rounded-2xl">
                      {/* WATERMARK OVERLAY BACK */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                        <span className="text-3xl font-black text-slate-900/10 rotate-[-25deg] uppercase tracking-widest select-none">
                          DIGITAL PROOF
                        </span>
                      </div>

                      <div className="border-b border-slate-200 pb-2">
                        <div className="text-[10px] font-bold text-slate-900 uppercase">
                          Important Institutional Instructions
                        </div>
                        <p className="text-[9px] text-slate-500 leading-tight mt-0.5">
                          1. This card is non-transferable and must be carried at all times on campus.
                          2. Loss of card must be reported immediately to school admin.
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[10px] space-y-1">
                        <div>
                          <div>
                            <span className="text-slate-400">Father:</span>{" "}
                            <strong>Rajesh Sharma</strong>
                          </div>
                          <div>
                            <span className="text-slate-400">Address:</span>{" "}
                            <span>B-4/12, Safdarjung Enclave, New Delhi</span>
                          </div>
                          <div>
                            <span className="text-slate-400">Valid Till:</span>{" "}
                            <strong>31 March 2027</strong>
                          </div>
                        </div>

                        {/* DYNAMIC QR CODE */}
                        <div className="w-16 h-16 bg-slate-100 border border-slate-300 rounded flex items-center justify-center shrink-0">
                          <QrCode className="w-12 h-12 text-slate-800" />
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[9px] text-slate-500">
                        <div className="italic">Authorized Signatory (Principal)</div>
                        <div className="font-mono">ID CARDO SECURE • VER 2.1</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 text-center">
                  <span className="text-xs text-slate-400 font-mono">
                    Bleed Margin: 3mm • Trim Size: 85.60 × 53.98 mm • Corner: 3.18mm
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-400">
                Select a proof to inspect.
              </div>
            )}
          </div>
        </div>

        {/* DIGITAL SIGNOFF & PRODUCTION FREEZE MODAL */}
        {showSignoffModal && selectedProof && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 animate-in fade-in duration-200">
              <div className="flex items-center gap-3 border-b border-slate-200 pb-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Authorize Digital Proof & Freeze Batch
                  </h3>
                  <p className="text-xs text-slate-500">
                    Proof ID: {selectedProof.id} • {selectedProof.cohort}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs text-slate-600">
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 leading-relaxed">
                  <strong>Legal Notice:</strong> As Head of Institution (Dr.
                  Sunita Rao), you are authorizing the final manufacture of{" "}
                  <strong>{selectedProof.cardQuantity} physical ID cards</strong>.
                  Spelling, photos, blood groups, and parent contacts are
                  guaranteed accurate.
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                  <div className="flex justify-between">
                    <span>Target Production Plant:</span>
                    <strong>Apex Secure Print Hub, Okhla</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Turnaround:</span>
                    <strong>48 Business Hours</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Direct Invoicing:</span>
                    <strong>₹45 / card (Central Billing)</strong>
                  </div>
                </div>

                <label className="flex items-start gap-2 pt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={signoffAcknowledged}
                    onChange={(e) => setSignoffAcknowledged(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-slate-800 font-medium">
                    I have thoroughly reviewed both front and back layouts and
                    authorize this batch for immediate thermal printing.
                  </span>
                </label>
              </div>

              <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowSignoffModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!signoffAcknowledged}
                  onClick={handleApproveProof}
                  className="px-5 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-xs"
                >
                  Confirm Sign-Off & Dispatch to Plant
                </button>
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}

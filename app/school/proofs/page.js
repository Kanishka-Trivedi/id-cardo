"use client";

import { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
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
} from "@/components/ui/icons";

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
          <div className="mb-4 p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* PROOF LIST & CATALOG */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 shadow-2xs">
              <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-3">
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
                      className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                        isSelected
                          ? "border-[#18181B] dark:border-[#F4F4F5] bg-[var(--bg-workspace)]"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="tabular-nums text-[10px] text-[var(--text-muted)]">
                            {proof.id}
                          </span>
                          <h4 className="text-xs font-bold text-[var(--text-primary)] mt-0.5">
                            {proof.templateName}
                          </h4>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {proof.cohort} • {proof.cardQuantity} Cards
                          </span>
                        </div>
                        <StatusChip
                          status={isApproved ? "approved" : "pending"}
                          label={isApproved ? "Approved" : "Pending Sign-off"}
                        />
                      </div>

                      <div className="mt-2 text-[10px] text-[var(--text-muted)] flex items-center justify-between">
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
              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 shadow-2xs text-xs space-y-2">
                <h4 className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-blue-600" />
                  Pre-Press Physical Specs
                </h4>
                <div className="text-[var(--text-secondary)] space-y-1">
                  <div className="flex justify-between py-1 border-b border-[var(--border-subtle)]">
                    <span>Card Format:</span>
                    <strong className="tabular-nums">{selectedProof.dimensions}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[var(--border-subtle)]">
                    <span>Substrate:</span>
                    <strong className="tabular-nums">Gloss PVC (Solid Core)</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[var(--border-subtle)]">
                    <span>Resolution:</span>
                    <strong className="tabular-nums">300 DPI CMYK Thermal</strong>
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
              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-2xs flex flex-col items-center">
                {/* TOOLBAR */}
                <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[var(--text-secondary)]">
                      View Side:
                    </span>
                    <div className="inline-flex rounded-lg border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-workspace)]">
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
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-workspace)] text-emerald-700 border border-[var(--border-subtle)] rounded-lg text-xs font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Signed off by Dr. Sunita Rao (Principal)
                      </span>
                    ) : (
                      <button
                        onClick={() => setShowSignoffModal(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg text-xs font-bold hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs transition-colors"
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
                          <div className="w-9 h-9 rounded-full bg-[var(--bg-card)] flex items-center justify-center text-blue-900 font-black text-xs shadow-2xs">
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
                        <span className="text-[9px] tabular-nums bg-blue-500/30 px-1.5 py-0.5 rounded border border-white/20">
                          2026-27
                        </span>
                      </div>

                      {/* BODY WITH STUDENT PHOTO & DETAILS */}
                      <div className="flex items-center gap-4 my-auto">
                        <div className="w-20 h-24 bg-[var(--bg-secondary)] rounded-lg overflow-hidden border-2 border-white/80 shrink-0 shadow-2xs">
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
                              <strong className="tabular-nums">01</strong>
                            </div>
                            <div>
                              <span className="text-blue-200 block text-[9px]">
                                Admission No
                              </span>
                              <strong className="tabular-nums">ICR-2026-9041</strong>
                            </div>
                            <div>
                              <span className="text-blue-200 block text-[9px]">
                                Blood Group
                              </span>
                              <strong className="tabular-nums text-red-300">
                                O+
                              </strong>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* FOOTER */}
                      <div className="flex items-center justify-between pt-2 border-t border-white/20 text-[9px] text-blue-200">
                        <span>Emergency: +91 98110 12345</span>
                        <span className="tabular-nums">DPS/RKP/SEC-6A/01</span>
                      </div>
                    </div>
                  ) : (
                    /* CARD BACK */
                    <div className="relative z-10 h-full flex flex-col justify-between bg-[var(--bg-card)] text-[var(--text-primary)] -m-5 p-5 rounded-xl">
                      {/* WATERMARK OVERLAY BACK */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                        <span className="text-3xl font-black text-slate-900/10 rotate-[-25deg] uppercase tracking-widest select-none">
                          DIGITAL PROOF
                        </span>
                      </div>

                      <div className="pb-2">
                        <div className="text-[10px] font-bold text-[var(--text-primary)] uppercase">
                          Important Institutional Instructions
                        </div>
                        <p className="text-[9px] text-[var(--text-muted)] leading-tight mt-0.5">
                          1. This card is non-transferable and must be carried at all times on campus.
                          2. Loss of card must be reported immediately to school admin.
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[10px] space-y-1">
                        <div>
                          <div>
                            <span className="text-[var(--text-muted)]">Father:</span>{" "}
                            <strong>Rajesh Sharma</strong>
                          </div>
                          <div>
                            <span className="text-[var(--text-muted)]">Address:</span>{" "}
                            <span>B-4/12, Safdarjung Enclave, New Delhi</span>
                          </div>
                          <div>
                            <span className="text-[var(--text-muted)]">Valid Till:</span>{" "}
                            <strong>31 March 2027</strong>
                          </div>
                        </div>

                        {/* DYNAMIC QR CODE */}
                        <div className="w-16 h-16 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded flex items-center justify-center shrink-0">
                          <QrCode className="w-12 h-12 text-[var(--text-primary)]" />
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between text-[9px] text-[var(--text-muted)]">
                        <div className="italic">Authorized Signatory (Principal)</div>
                        <div className="tabular-nums">ID CARDO SECURE • VER 2.1</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 text-center">
                  <span className="text-xs text-[var(--text-muted)] tabular-nums">
                    Bleed Margin: 3mm • Trim Size: 85.60 × 53.98 mm • Corner: 3.18mm
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-12 text-center text-[var(--text-muted)]">
                Select a proof to inspect.
              </div>
            )}
          </div>
        </div>

        {/* DIGITAL SIGNOFF & PRODUCTION FREEZE MODAL */}
        <Modal
          isOpen={Boolean(showSignoffModal && selectedProof)}
          onClose={() => {
            setShowSignoffModal(false);
            setSignoffAcknowledged(false);
          }}
          size="md"
          isDirty={signoffAcknowledged}
          titleId="proof-signoff-modal-title"
        >
          {selectedProof && (
            <>
              <Modal.Header
                titleId="proof-signoff-modal-title"
                onClose={() => {
                  setShowSignoffModal(false);
                  setSignoffAcknowledged(false);
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 id="proof-signoff-modal-title" className="text-base font-bold text-[var(--text-primary)]">
                      Authorize Digital Proof & Freeze Batch
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Proof ID: <span className="tabular-nums">{selectedProof.id}</span> · {selectedProof.cohort}
                    </p>
                  </div>
                </div>
              </Modal.Header>

              <Modal.Body className="space-y-3 text-xs text-[var(--text-secondary)]">
                <div className="p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] leading-relaxed flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Production Freeze Notice:</strong> Approving{" "}
                    <strong>{selectedProof.cardQuantity} physical ID cards</strong>{" "}
                    freezes this batch for print. Any subsequent corrections require a paid reprint.
                  </div>
                </div>

                <div className="p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg space-y-1">
                  <div className="flex justify-between">
                    <span>Target Production Plant:</span>
                    <strong className="text-[var(--text-primary)]">Apex Secure Print Hub, Okhla</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Turnaround:</span>
                    <strong className="text-[var(--text-primary)]">48 Business Hours</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Direct Invoicing:</span>
                    <strong className="text-[var(--text-primary)] tabular-nums">₹45 / card (Central Billing)</strong>
                  </div>
                </div>

                <label className="flex items-start gap-2 pt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={signoffAcknowledged}
                    onChange={(e) => setSignoffAcknowledged(e.target.checked)}
                    className="mt-0.5 rounded border-[var(--border-subtle)] text-blue-600 focus:ring-[#2563EB]/25"
                  />
                  <span className="text-[var(--text-primary)] font-medium">
                    I have thoroughly reviewed both front and back layouts and
                    authorize this batch for immediate thermal printing.
                  </span>
                </label>
              </Modal.Body>

              <Modal.Footer>
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={() => {
                    setShowSignoffModal(false);
                    setSignoffAcknowledged(false);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="button"
                  disabled={!signoffAcknowledged}
                  onClick={handleApproveProof}
                >
                  Confirm Sign-Off & Dispatch to Plant
                </Button>
              </Modal.Footer>
            </>
          )}
        </Modal>
      </PageContainer>
    </AppShell>
  );
}

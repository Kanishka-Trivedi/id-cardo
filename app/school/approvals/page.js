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
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCcw,
  FileCheck,
  UserCheck,
  ShieldCheck,
  ChevronRight,
  Send,
  MessageSquare,
  Lock,
  Eye,
} from "@/components/ui/icons";

const MOCK_TEACHER_BATCHES = [
  {
    id: "BAT-6A-2026",
    classGrade: "Class 6",
    section: "A",
    teacherName: "Mrs. Anjali Mehta",
    teacherEmail: "anjali.mehta@dpsrkp.net",
    submittedAt: "28 Nov 2026, 09:15 AM",
    totalStudents: 42,
    consentVerifiedCount: 40,
    consentPendingCount: 2,
    photosApprovedCount: 39,
    photosPendingCount: 3,
    status: "pending_review",
    notes:
      "All student addresses and parent emergency phone numbers double-checked against admission registry.",
  },
  {
    id: "BAT-10B-2026",
    classGrade: "Class 10",
    section: "B",
    teacherName: "Mrs. Sunita Sharma",
    teacherEmail: "sunita.sharma@dpsrkp.net",
    submittedAt: "27 Nov 2026, 04:30 PM",
    totalStudents: 45,
    consentVerifiedCount: 45,
    consentPendingCount: 0,
    photosApprovedCount: 45,
    photosPendingCount: 0,
    status: "ready_for_approval",
    notes: "CBSE board candidate cohort. 100% parent digital consent signed.",
  },
  {
    id: "BAT-11A-2026",
    classGrade: "Class 11",
    section: "A",
    teacherName: "Mr. Rajiv Nambiar",
    teacherEmail: "rajiv.nambiar@dpsrkp.net",
    submittedAt: "26 Nov 2026, 11:45 AM",
    totalStudents: 38,
    consentVerifiedCount: 35,
    consentPendingCount: 3,
    photosApprovedCount: 32,
    photosPendingCount: 6,
    status: "revision_requested",
    notes:
      "Returned on 27 Nov for 6 missing uniform photos. Teacher notified.",
  },
];

export default function TeacherApprovalsPage() {
  const { workflowState, advanceOrderStage } = useWorkflow();
  const isCustomSchool = workflowState && workflowState.scenario !== "existing_school";
  const [batches, setBatches] = useState(MOCK_TEACHER_BATCHES);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [successToast, setSuccessToast] = useState("");

  useEffect(() => {
    const submittedFromTeachers = workflowState?.submittedTeacherBatches || [];
    if (!isCustomSchool) {
      setBatches([...submittedFromTeachers, ...MOCK_TEACHER_BATCHES]);
      return;
    }
    const awaiting = (workflowState?.orders || []).filter(
      (o) => o.currentStageKey === "school_data_approved"
    );
    const invitedTeacher = (workflowState?.customStaff || []).find((s) => s.role !== "School Admin");
    const customList = awaiting.map((ord) => ({
      id: ord.batchId || ord.id,
      classGrade: (ord.classes || [])[0] || "Configured Cohort",
      section: "All",
      teacherName: invitedTeacher?.name || "Class Teacher",
      teacherEmail: invitedTeacher?.email || "teacher@school.edu.in",
      submittedAt: ord.createdAt || "Just now",
      totalStudents: ord.studentCount || (workflowState?.customStudents || []).length || 1,
      consentVerifiedCount: ord.studentCount || 1,
      consentPendingCount: 0,
      photosApprovedCount: ord.studentCount || 1,
      photosPendingCount: 0,
      status: "ready_for_approval",
      notes: `Submitted for order ${ord.id} (${ord.orderName}). Cost: ${ord.formattedTotal || "Calculated"}.`,
    }));
    setBatches([...submittedFromTeachers, ...customList]);
  }, [isCustomSchool, workflowState?.orders, workflowState?.customStaff, workflowState?.customStudents, workflowState?.submittedTeacherBatches]);

  const handleApproveBatch = (batchId) => {
    const principalLabel =
      workflowState?.schoolOnboardingDraft?.principalName || "Dr. Sunita Rao";
    const awaiting = (workflowState.orders || []).find((o) => o.currentStageKey === "school_data_approved");
    if (awaiting) {
      advanceOrderStage(
        awaiting.id,
        "data_sharing_authorized",
        `${principalLabel} (School Admin)`,
        `Approved classroom batch ${batchId}; ready to authorize reseller data grant`
      );
    }
    setBatches((prev) =>
      prev.map((b) =>
        b.id === batchId
          ? { ...b, status: "approved", approvedAt: "Just now" }
          : b
      )
    );
    setSelectedBatch(null);
    setSuccessToast(`Batch ${batchId} locked and approved for ID production!`);
    setTimeout(() => setSuccessToast(""), 4000);
  };

  const handleRejectBatch = () => {
    if (!selectedBatch) return;
    setBatches((prev) =>
      prev.map((b) =>
        b.id === selectedBatch.id
          ? {
              ...b,
              status: "revision_requested",
              revisionNote: rejectReason,
            }
          : b
      )
    );
    setShowRejectModal(false);
    setSelectedBatch(null);
    setRejectReason("");
    setSuccessToast(
      `Batch returned to teacher with revision notes.`
    );
    setTimeout(() => setSuccessToast(""), 4000);
  };

  return (
    <AppShell role="school">
      <PageContainer
        title="Teacher Data Approval Queue"
        subtitle="Review, verify, and authorize class student rosters submitted by assigned class teachers."
      >
        {successToast && (
          <div className="mb-4 p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>{successToast}</span>
          </div>
        )}

        {/* SUMMARY METRICS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-[var(--bg-card)] p-4 border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
              Pending Principal Sign-off
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              {batches.filter((b) => b.status !== "approved").length} Batches
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">
              125 student records awaiting review
            </div>
          </div>

          <div className="bg-[var(--bg-card)] p-4 border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
              DPDP Compliance Check
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              96% Ready
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">
              120 of 125 parent consents recorded
            </div>
          </div>

          <div className="bg-[var(--bg-card)] p-4 border border-[var(--border-subtle)] rounded-xl shadow-2xs">
            <div className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
              Production Frozen Batches
            </div>
            <div className="text-2xl font-bold text-[var(--text-secondary)] mt-1">
              {batches.filter((b) => b.status === "approved").length} Batches
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">
              Locked against accidental teacher edits
            </div>
          </div>
        </div>

        {/* BATCHES LIST */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          <div className="p-4 bg-[var(--bg-workspace)] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Teacher Submission Batches
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Approving a batch locks all student records and signs off for
                reseller proof generation.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {batches.map((batch) => {
              const isApproved = batch.status === "approved";
              const isRevision = batch.status === "revision_requested";

              return (
                <div
                  key={batch.id}
                  className="p-5 hover:bg-[var(--bg-workspace)] transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-base font-bold text-[var(--text-primary)]">
                          {batch.classGrade} - Section {batch.section}
                        </span>
                        <span className="tabular-nums text-xs px-2 py-0.5 bg-[var(--bg-secondary)] text-[var(--text-secondary)] rounded">
                          {batch.id}
                        </span>
                        {isApproved ? (
                          <StatusChip status="approved" label="Production Locked" />
                        ) : isRevision ? (
                          <StatusChip
                            status="rejected"
                            label="Revision Requested"
                          />
                        ) : (
                          <StatusChip
                            status="pending"
                            label="Pending Sign-Off"
                          />
                        )}
                      </div>

                      <div className="mt-1 text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span>
                          Class Teacher:{" "}
                          <strong className="text-[var(--text-secondary)]">
                            {batch.teacherName}
                          </strong>{" "}
                          ({batch.teacherEmail})
                        </span>
                        <span>•</span>
                        <span>Submitted: {batch.submittedAt}</span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <span className="px-2.5 py-1 bg-[var(--bg-secondary)] rounded-md font-medium text-[var(--text-secondary)]">
                          Total: {batch.totalStudents} Students
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-md font-medium ${
                            batch.consentPendingCount === 0
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          Parent Consent: {batch.consentVerifiedCount}/
                          {batch.totalStudents}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-md font-medium ${
                            batch.photosPendingCount === 0
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-blue-50 text-blue-700 border border-blue-200"
                          }`}
                        >
                          Photos QC Ready: {batch.photosApprovedCount}/
                          {batch.totalStudents}
                        </span>
                      </div>

                      {batch.notes && (
                        <p className="mt-2 text-xs italic text-[var(--text-muted)] bg-[var(--bg-workspace)] p-2 rounded border border-[var(--border-subtle)] max-w-2xl">
                          &quot;{batch.notes}&quot;
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-start lg:self-center shrink-0">
                      {!isApproved && (
                        <>
                          <button
                            onClick={() => {
                              setSelectedBatch(batch);
                              setShowRejectModal(true);
                            }}
                            className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                          >
                            Return for Revision
                          </button>
                          <button
                            onClick={() => handleApproveBatch(batch.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] transition-colors shadow-2xs"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            Lock & Authorize for Production
                          </button>
                        </>
                      )}
                      {isApproved && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          Ready for Pre-Press Proof
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RETURN REVISION MODAL */}
        <Modal
          isOpen={Boolean(showRejectModal && selectedBatch)}
          onClose={() => {
            setShowRejectModal(false);
            setRejectReason("");
          }}
          size="sm"
          isDirty={Boolean(rejectReason.trim())}
          titleId="return-cohort-modal-title"
        >
          {selectedBatch && (
            <>
              <Modal.Header
                titleId="return-cohort-modal-title"
                title="Return Cohort to Class Teacher"
                subtitle={`Returning ${selectedBatch.classGrade} - Section ${selectedBatch.section} to ${selectedBatch.teacherName} for data correction.`}
                onClose={() => {
                  setShowRejectModal(false);
                  setRejectReason("");
                }}
              />

              <Modal.Body className="space-y-3">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Revision Reason & Specific Instructions *
                </label>
                <textarea
                  required
                  rows={4}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. 3 photos are blur/low resolution; verify parent contact number for roll no 14."
                  className="w-full text-xs p-3 border border-[var(--border-subtle)] bg-[var(--bg-workspace)] text-[var(--text-primary)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
              </Modal.Body>

              <Modal.Footer>
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectReason("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  type="button"
                  disabled={!rejectReason.trim()}
                  onClick={handleRejectBatch}
                >
                  Send Revision Note
                </Button>
              </Modal.Footer>
            </>
          )}
        </Modal>
      </PageContainer>
    </AppShell>
  );
}

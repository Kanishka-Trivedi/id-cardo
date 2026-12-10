"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import resellerService from "@/services/resellerService";
import {
  Share2,
  Search,
  Camera,
  Layers,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  Edit3,
} from "@/components/ui/icons";

function GroupDetailContent() {
  const params = useParams();
  const groupId = params?.groupId || "GRP-2026-001";

  const [group, setGroup] = useState(null);
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Propose correction modal state
  const [showPropModal, setShowPropModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [propField, setPropField] = useState("emergencyContact");
  const [proposedValue, setProposedValue] = useState("");
  const [propReason, setPropReason] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    Promise.all([
      resellerService.getGroupById(groupId),
      resellerService.getStudentsByGroup(groupId, { search: searchQuery }),
    ]).then(([grp, stus]) => {
      setGroup(grp);
      setStudents(stus);
      setIsLoading(false);
    });
  }, [groupId, searchQuery]);

  const handleProposeCorrection = (e) => {
    e.preventDefault();
    if (!selectedStudent || !proposedValue) return;

    resellerService
      .proposeCorrection({
        schoolId: group.schoolId,
        schoolName: group.schoolName,
        studentId: selectedStudent.id,
        studentName: selectedStudent.name,
        field: propField,
        originalValue: selectedStudent[propField] || "None",
        proposedValue: proposedValue,
        reason: propReason || "Pre-press file review identified clarification needed.",
      })
      .then(() => {
        setShowPropModal(false);
        setSelectedStudent(null);
        setProposedValue("");
        setPropReason("");
        setToastMessage(
          "Correction proposal submitted to School Admin for verification! (Original record remains unchanged until approved)."
        );
        setTimeout(() => setToastMessage(""), 5000);
      });
  };

  if (isLoading || !group) {
    return (
      <AppShell role="reseller">
        <PageContainer title="Shared Student Records">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            Loading authorized data records...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="reseller">
      <PageContainer
        title={group.name}
        subtitle={`School: ${group.schoolName} • ${group.studentCount} Authorized Student Records`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/reseller/groups"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Groups</span>
            </Link>

            <Link
              href={`/reseller/batches/new?group=${group.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-lg shadow-2xs"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Launch Batch Generator</span>
            </Link>
          </div>
        }
      >
        {toastMessage && (
          <div className="mb-4 p-3 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* DATA SCOPE & PRIVACY NOTICE */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 mb-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[var(--text-secondary)]">Permitted Fields:</span>
            <div className="flex flex-wrap gap-1">
              {group.permittedFields?.map((f, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded bg-[var(--bg-secondary)] text-[var(--text-secondary)] font-semibold text-[10px]"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-[var(--text-secondary)] font-medium">
              Grant Valid Until: {group.expiresAt}
            </span>
          </div>
        </div>

        {/* SEARCH BAR */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 mb-5 shadow-2xs flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search student by name, roll no, or admission no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-[var(--border-subtle)] rounded-lg focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
            />
          </div>

          <span className="text-xs text-[var(--text-muted)]">
            Displaying: <strong>{students.length} Students</strong>
          </span>
        </div>

        {/* STUDENT DATA TABLE */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          <div className="p-4 bg-[var(--bg-workspace)] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Student Records (Read-Only Data Grant)
            </h3>
            <span className="text-xs text-[var(--text-muted)]">
              Resellers propose corrections; cannot silently overwrite school data.
            </span>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-2.5 px-3">Roll</th>
                  <th className="py-2.5 px-3">Photo</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Admission No</th>
                  <th className="py-2.5 px-3">Class/Sec</th>
                  <th className="py-2.5 px-3">Blood Grp</th>
                  <th className="py-2.5 px-3">Emergency Contact</th>
                  <th className="py-2.5 px-3">Pre-Flight</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {students.map((stu) => (
                  <tr key={stu.id} className="hover:bg-[var(--bg-workspace)]">
                    <td className="py-3 px-3 tabular-nums font-bold text-[var(--text-secondary)]">
                      {stu.rollNo}
                    </td>

                    <td className="py-3 px-3">
                      <div className="w-9 h-12 bg-[var(--bg-secondary)] rounded border border-[var(--border-subtle)] overflow-hidden shrink-0">
                        {stu.photoUrl ? (
                          <img
                            src={stu.photoUrl}
                            alt={stu.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Camera className="w-4 h-4 text-slate-300" />
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3 font-bold text-[var(--text-primary)]">
                      {stu.name}
                    </td>

                    <td className="py-3 px-3 tabular-nums text-[var(--text-secondary)]">
                      {stu.admissionNo}
                    </td>

                    <td className="py-3 px-3">
                      {stu.classGrade} - {stu.section}
                    </td>

                    <td className="py-3 px-3">
                      <span className="tabular-nums font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded text-[10px]">
                        {stu.bloodGroup}
                      </span>
                    </td>

                    <td className="py-3 px-3 tabular-nums text-[var(--text-secondary)]">
                      {stu.emergencyContact}
                    </td>

                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Valid
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedStudent(stu);
                          setShowPropModal(true);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] rounded shadow-2xs transition-colors"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Propose Correction</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* PROPOSE CORRECTION MODAL */}
        <Modal
          isOpen={Boolean(showPropModal && selectedStudent)}
          onClose={() => {
            setShowPropModal(false);
            setProposedValue("");
            setPropReason("");
          }}
          size="sm"
          isDirty={Boolean(proposedValue.trim() || propReason.trim())}
          titleId="reseller-propose-correction-title"
        >
          {selectedStudent && (
            <form onSubmit={handleProposeCorrection} className="flex flex-col flex-1 min-h-0 text-xs">
              <Modal.Header
                titleId="reseller-propose-correction-title"
                title="Propose Student Data Correction"
                onClose={() => {
                  setShowPropModal(false);
                  setProposedValue("");
                  setPropReason("");
                }}
              />

              <Modal.Body className="space-y-3">
                <div className="p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] text-[11px] leading-relaxed">
                  <strong>Non-Overwriting Policy:</strong> As an external reseller
                  partner, you cannot alter student records directly. Proposing a
                  correction routes this ticket to School Admin Dr. Sunita Rao for
                  statutory sign-off.
                </div>

                <div>
                  <span className="text-[var(--text-muted)] block mb-1">Student:</span>
                  <div className="font-bold text-[var(--text-primary)]">
                    {selectedStudent.name} ({selectedStudent.admissionNo} · Roll {selectedStudent.rollNo})
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Attribute Requiring Correction *
                  </label>
                  <select
                    value={propField}
                    onChange={(e) => setPropField(e.target.value)}
                    className="w-full p-2 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-workspace)] text-[var(--text-primary)]"
                  >
                    <option value="emergencyContact">Emergency Contact Phone</option>
                    <option value="bloodGroup">Blood Group</option>
                    <option value="name">Name Spelling</option>
                    <option value="dob">Date of Birth</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Proposed Correct Value *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={`Enter corrected ${propField}...`}
                    value={proposedValue}
                    onChange={(e) => setProposedValue(e.target.value)}
                    className="w-full p-2 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-workspace)] text-[var(--text-primary)] focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Verification Note / Reason *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="e.g. Parent provided hospital card at ID verification camp..."
                    value={propReason}
                    onChange={(e) => setPropReason(e.target.value)}
                    className="w-full p-2 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-workspace)] text-[var(--text-primary)]"
                  />
                </div>
              </Modal.Body>

              <Modal.Footer>
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={() => {
                    setShowPropModal(false);
                    setProposedValue("");
                    setPropReason("");
                  }}
                >
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Submit Proposal to School
                </Button>
              </Modal.Footer>
            </form>
          )}
        </Modal>
      </PageContainer>
    </AppShell>
  );
}

export default function ResellerGroupDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-8 text-center text-xs text-[var(--text-muted)]">
          Loading student data...
        </div>
      }
    >
      <GroupDetailContent />
    </React.Suspense>
  );
}

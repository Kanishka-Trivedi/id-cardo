"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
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
} from "lucide-react";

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
          <div className="p-8 text-center text-xs text-slate-500">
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Groups</span>
            </Link>

            <Link
              href={`/reseller/batches/new?group=${group.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-xs"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Launch Batch Generator</span>
            </Link>
          </div>
        }
      >
        {toastMessage && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* DATA SCOPE & PRIVACY NOTICE */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">Permitted Fields:</span>
            <div className="flex flex-wrap gap-1">
              {group.permittedFields?.map((f, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold text-[10px]"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-amber-800 font-medium">
              Grant Valid Until: {group.expiresAt}
            </span>
          </div>
        </div>

        {/* SEARCH BAR */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search student by name, roll no, or admission no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
          </div>

          <span className="text-xs text-slate-500">
            Displaying: <strong>{students.length} Students</strong>
          </span>
        </div>

        {/* STUDENT DATA TABLE */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Student Records (Read-Only Data Grant)
            </h3>
            <span className="text-xs text-slate-500">
              Resellers propose corrections; cannot silently overwrite school data.
            </span>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 uppercase font-semibold">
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
              <tbody className="divide-y divide-slate-100">
                {students.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono font-bold text-slate-700">
                      {stu.rollNo}
                    </td>

                    <td className="py-3 px-3">
                      <div className="w-9 h-12 bg-slate-100 rounded border border-slate-200 overflow-hidden shrink-0">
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

                    <td className="py-3 px-3 font-bold text-slate-900">
                      {stu.name}
                    </td>

                    <td className="py-3 px-3 font-mono text-slate-600">
                      {stu.admissionNo}
                    </td>

                    <td className="py-3 px-3">
                      {stu.classGrade} - {stu.section}
                    </td>

                    <td className="py-3 px-3">
                      <span className="font-mono font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded text-[10px]">
                        {stu.bloodGroup}
                      </span>
                    </td>

                    <td className="py-3 px-3 font-mono text-slate-600">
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
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded shadow-2xs transition-colors"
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

        {/* PROPOSE CORRECTION MODAL (R-07) */}
        {showPropModal && selectedStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 text-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Propose Student Data Correction
                </h3>
                <button
                  onClick={() => setShowPropModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              </div>

              <div className="p-3 bg-amber-50 rounded-lg text-amber-900 text-[11px] leading-relaxed">
                <strong>Non-Overwriting Policy:</strong> As an external reseller
                partner, you cannot alter student records directly. Proposing a
                correction routes this ticket to School Admin Dr. Sunita Rao for
                statutory sign-off.
              </div>

              <form onSubmit={handleProposeCorrection} className="space-y-3">
                <div>
                  <span className="text-slate-500 block mb-1">Student:</span>
                  <div className="font-bold text-slate-900">
                    {selectedStudent.name} ({selectedStudent.admissionNo} • Roll {selectedStudent.rollNo})
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Attribute Requiring Correction *
                  </label>
                  <select
                    value={propField}
                    onChange={(e) => setPropField(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="emergencyContact">Emergency Contact Phone</option>
                    <option value="bloodGroup">Blood Group</option>
                    <option value="name">Name Spelling</option>
                    <option value="dob">Date of Birth</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Proposed Correct Value *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={`Enter corrected ${propField}...`}
                    value={proposedValue}
                    onChange={(e) => setProposedValue(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Verification Note / Reason *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="e.g. Parent provided hospital card at ID verification camp..."
                    value={propReason}
                    onChange={(e) => setPropReason(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPropModal(false)}
                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold shadow-xs"
                  >
                    Submit Proposal to School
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

export default function ResellerGroupDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-500">
          Loading student data...
        </div>
      }
    >
      <GroupDetailContent />
    </React.Suspense>
  );
}

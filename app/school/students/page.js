"use client";

import React, { useState, useEffect, useMemo } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import RoleBadge from "@/components/ui/RoleBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusChip from "@/components/ui/StatusChip";
import EmptyState from "@/components/ui/EmptyState";
import { useWorkflow } from "@/context/WorkflowContext";
import { schoolService } from "@/services/schoolService";
import {
  Users,
  Search,
  Filter,
  Plus,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Lock,
  X,
  FileSpreadsheet,
  Calendar,
  Phone,
  MapPin,
  Camera,
  Info,
} from "@/components/ui/icons";
import Link from "next/link";

export default function SchoolStudentsPage() {
  const { workflowState, addRosterStudent } = useWorkflow();
  const isCustomSchool = workflowState && workflowState.scenario !== "existing_school";
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [consentFilter, setConsentFilter] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    classGrade: "Class 6",
    section: "A",
    rollNo: "",
    dob: "",
    bloodGroup: "B+",
    emergencyContact: "",
    fatherName: "",
  });
  const [toast, setToast] = useState(null);

  const fetchStudents = () => {
    if (isCustomSchool) {
      setStudents(workflowState.customStudents || []);
      setClasses(workflowState.customClasses || []);
    } else {
      schoolService.getStudents().then((data) => setStudents(data));
      schoolService.getClasses().then((data) => setClasses(data));
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [isCustomSchool, workflowState?.customStudents, workflowState?.customClasses]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (classFilter !== "all" && s.classGrade !== classFilter) return false;
      if (consentFilter !== "all" && s.consentStatus !== consentFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const matchName = s.name.toLowerCase().includes(q);
        const matchAdm = s.admissionNo.toLowerCase().includes(q);
        const matchRoll = s.rollNo.includes(q);
        if (!matchName && !matchAdm && !matchRoll) return false;
      }
      return true;
    });
  }, [students, classFilter, consentFilter, search]);

  const handleCreateStudent = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const payload = {
      name: formData.name.trim(),
      classGrade: formData.classGrade,
      section: formData.section,
      rollNo: formData.rollNo.trim() || "1",
      dob: formData.dob || "15 Aug 2014",
      bloodGroup: formData.bloodGroup,
      emergencyContact: formData.emergencyContact.trim() || "+91 98110 00000",
      fatherName: formData.fatherName.trim() || "Parent Name",
    };

    if (isCustomSchool) {
      const newStu = addRosterStudent(payload);
      setIsAddModalOpen(false);
      setFormData({
        name: "",
        classGrade: classes[0]?.grade || "Class 6",
        section: classes[0]?.sections?.[0] || "A",
        rollNo: "",
        dob: "",
        bloodGroup: "B+",
        emergencyContact: "",
        fatherName: "",
      });
      setToast(`Student "${newStu.name}" enrolled successfully with ID ${newStu.admissionNo}.`);
      setTimeout(() => setToast(null), 5000);
      return;
    }

    schoolService
      .createStudent(payload)
      .then((newStu) => {
        fetchStudents();
        setIsAddModalOpen(false);
        setFormData({
          name: "",
          classGrade: "Class 6",
          section: "A",
          rollNo: "",
          dob: "",
          bloodGroup: "B+",
          emergencyContact: "",
          fatherName: "",
        });
        setToast(`Student "${newStu.name}" enrolled successfully with ID ${newStu.admissionNo}. Parent consent SMS link dispatched.`);
        setTimeout(() => setToast(null), 5000);
      });
  };

  return (
    <AppShell initialRole="school">
      <PageContainer
        title="Student Enrollment Roster & Profiles"
        subtitle="Comprehensive student directory. Supervise parental DPDP Act consents, photo QC readiness, and locked production snapshot states."
        badge={
          <div className="flex items-center gap-2">
            <RoleBadge role="school" />
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Link href="/school/import">
              <Button variant="secondary" size="sm" leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}>
                Import CSV
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              className=""
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setIsAddModalOpen(true)}
            >
              Add Student
            </Button>
          </div>
        }
      >
        {/* Global Toast */}
        {toast && (
          <div className="p-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs sm:text-sm flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toast}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-subtle)] shadow-2xs p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by student name, admission no, or roll no..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-xs sm:text-sm pl-9 pr-3 py-1.5 rounded-lg border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Class Filter */}
              <div className="flex items-center gap-1.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5">
                <span className="text-[var(--text-muted)] font-medium">Class:</span>
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="bg-transparent font-semibold text-[var(--text-secondary)] focus:outline-none cursor-pointer"
                >
                  <option value="all">All Grades</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.grade}>{c.grade}</option>
                  ))}
                </select>
              </div>

              {/* Consent Filter */}
              <div className="flex items-center gap-1.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5">
                <span className="text-[var(--text-muted)] font-medium">Consent:</span>
                <select
                  value={consentFilter}
                  onChange={(e) => setConsentFilter(e.target.value)}
                  className="bg-transparent font-semibold text-[var(--text-secondary)] focus:outline-none cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="verified">Verified (Digital)</option>
                  <option value="paper_signed">Signed Paper Form</option>
                  <option value="pending">Pending Sign</option>
                </select>
              </div>

              {(search || classFilter !== "all" || consentFilter !== "all") && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearch("");
                    setClassFilter("all");
                    setConsentFilter("all");
                  }}
                  className="text-xs text-[var(--text-muted)]"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Student Table */}
        <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border-subtle)] shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[var(--bg-workspace)] border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wide">
                  <th className="py-3 px-4">Student & Admission No</th>
                  <th className="py-3 px-4">Class & Roll</th>
                  <th className="py-3 px-4">Parent DPDP Consent</th>
                  <th className="py-3 px-4 text-center">Photo QC</th>
                  <th className="py-3 px-4 text-center">Print Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredStudents.map((stu) => (
                  <tr
                    key={stu.id}
                    className="hover:bg-[var(--bg-workspace)] transition-colors group cursor-pointer"
                    onClick={() => {
                      setSelectedStudent(stu);
                      setIsDrawerOpen(true);
                    }}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {stu.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-[var(--text-primary)] text-xs sm:text-sm group-hover:text-[var(--text-primary)] transition-colors">
                            {stu.name}
                          </div>
                          <div className="text-[11px] font-mono text-blue-700 font-semibold mt-0.5">
                            {stu.admissionNo}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs">
                      <div className="font-semibold text-[var(--text-primary)]">{stu.classGrade} - {stu.section}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">Roll No: {stu.rollNo}</div>
                    </td>

                    <td className="py-3.5 px-4 text-xs">
                      <div className="flex items-center gap-1.5 font-medium">
                        {stu.consentStatus === "verified" ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[11px]">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            Digital OTP Verified
                          </span>
                        ) : stu.consentStatus === "paper_signed" ? (
                          <span className="inline-flex items-center gap-1 text-[var(--text-secondary)] font-semibold bg-[var(--bg-secondary)] px-2 py-0.5 rounded border border-[var(--border-subtle)] text-[11px]">
                            <ShieldCheck className="w-3 h-3 text-blue-600" />
                            Signed Paper Form
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[11px]">
                            <Clock className="w-3 h-3 text-amber-600" />
                            Pending Parent Sign
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          stu.photoStatus === "approved"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : stu.photoStatus === "crop_needed"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {stu.photoStatus === "approved" ? "Pass" : stu.photoStatus === "crop_needed" ? "Crop Needed" : "Missing"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {stu.isLockedForPrinting ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-2 py-0.5 rounded">
                          <Lock className="w-3 h-3 text-[var(--text-muted)]" />
                          Locked
                        </span>
                      ) : (
                        <span className="text-[11px] text-[var(--text-muted)] font-medium">Draft</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedStudent(stu);
                          setIsDrawerOpen(true);
                        }}
                      >
                        Profile
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </PageContainer>

      {/* Student Detail Dossier Drawer */}
      {isDrawerOpen && selectedStudent && (
        <div
          className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-xl bg-[var(--bg-card)] shadow-2xl border-l border-[var(--border-subtle)] flex flex-col animate-in slide-in-from-right duration-200">
              <div className="px-6 py-5 bg-slate-900 text-white shrink-0 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-mono text-xs font-bold text-blue-300 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-700/80">
                    {selectedStudent.admissionNo}
                  </span>
                  <h2 className="text-lg font-bold text-white tracking-tight">{selectedStudent.name}</h2>
                  <div className="text-xs text-[var(--text-muted)]">
                    {selectedStudent.classGrade} Section {selectedStudent.section} · Roll No: {selectedStudent.rollNo}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs sm:text-sm">
                <div className="p-3.5 bg-[var(--bg-workspace)] rounded-xl border border-[var(--border-subtle)] space-y-2">
                  <div className="font-bold text-[var(--text-primary)] text-xs">Vital & Medical Identity Fields</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[var(--text-muted)]">Date of Birth:</span>
                      <div className="font-semibold text-[var(--text-primary)]">{selectedStudent.dob}</div>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)]">Blood Group:</span>
                      <div className="font-bold text-rose-700">{selectedStudent.bloodGroup}</div>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)]">Emergency Phone:</span>
                      <div className="font-semibold text-[var(--text-primary)]">{selectedStudent.emergencyContact}</div>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)]">Father / Guardian:</span>
                      <div className="font-semibold text-[var(--text-primary)]">{selectedStudent.fatherName}</div>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl space-y-1.5">
                  <div className="font-bold text-[var(--text-primary)] text-xs flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Parent Consent Audit Trail (DPDP Act)
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">Verification Mechanism: <strong>{selectedStudent.consentType}</strong></div>
                  <div className="text-[11px] text-[var(--text-muted)]">Record Version: v{selectedStudent.version} · Last validated {selectedStudent.lastUpdated}</div>
                </div>

                {selectedStudent.isLockedForPrinting && (
                  <div className="p-3.5 bg-[var(--bg-secondary)] rounded-xl border border-[var(--border-subtle)] space-y-1 text-xs text-[var(--text-secondary)]">
                    <div className="font-bold flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                      Production Snapshot Frozen:
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                      This student profile is included in an approved production batch. Any source edits will create a new draft version and will not modify the frozen print file.
                    </p>
                  </div>
                )}
              </div>

              <div className="p-4 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] text-right shrink-0">
                <Button variant="secondary" size="sm" onClick={() => setIsDrawerOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[var(--bg-card)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">Enroll New Student</h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">Enter core identification fields for the student profile.</p>
              </div>
              <button type="button" onClick={() => setIsAddModalOpen(false)} className="text-[var(--text-muted)] hover:text-[var(--text-secondary)]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="space-y-3 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="font-semibold text-[var(--text-secondary)] text-xs">Student Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ishaan Verma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--text-secondary)] text-xs">Grade</label>
                  <select
                    value={formData.classGrade}
                    onChange={(e) => setFormData({ ...formData, classGrade: e.target.value })}
                    className="w-full px-2 py-2 rounded-lg border border-[var(--border-subtle)] text-xs bg-[var(--bg-card)]"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.grade}>{c.grade}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[var(--text-secondary)] text-xs">Section</label>
                  <input
                    type="text"
                    placeholder="A"
                    value={formData.section}
                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                    className="w-full px-2 py-2 rounded-lg border border-[var(--border-subtle)] text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[var(--text-secondary)] text-xs">Roll No</label>
                  <input
                    type="text"
                    placeholder="15"
                    value={formData.rollNo}
                    onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                    className="w-full px-2 py-2 rounded-lg border border-[var(--border-subtle)] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--text-secondary)] text-xs">Blood Group</label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full px-2 py-2 rounded-lg border border-[var(--border-subtle)] text-xs bg-[var(--bg-card)]"
                  >
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[var(--text-secondary)] text-xs">Emergency Phone</label>
                  <input
                    type="text"
                    placeholder="+91 98110 00000"
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                    className="w-full px-2 py-2 rounded-lg border border-[var(--border-subtle)] text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button variant="ghost" size="sm" type="button" onClick={() => setIsAddModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" className="">
                  Save Student Profile
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

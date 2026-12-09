"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import teacherService from "@/services/teacherService";
import {
  User,
  Camera,
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  WifiOff,
  Clock,
  Lock,
} from "@/components/ui/icons";

function StudentDetailContent() {
  const params = useParams();
  const router = useRouter();
  const studentId = params?.studentId;

  const [student, setStudent] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    rollNo: "",
    dob: "",
    gender: "Male",
    bloodGroup: "",
    emergencyContact: "",
    fatherName: "",
    motherName: "",
    address: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successToast, setSuccessToast] = useState("");

  useEffect(() => {
    if (!studentId) return;
    teacherService
      .getStudentById(studentId)
      .then((data) => {
        setStudent(data);
        setFormData({
          name: data.name || "",
          rollNo: data.rollNo || "",
          dob: data.dob || "",
          gender: data.gender || "Male",
          bloodGroup: data.bloodGroup || "",
          emergencyContact: data.emergencyContact || "",
          fatherName: data.fatherName || "",
          motherName: data.motherName || "",
          address: data.address || "",
        });
        setIsLoading(false);
      })
      .catch((err) => {
        setErrorMsg(err.message || "Failed to load student record.");
        setIsLoading(false);
      });
  }, [studentId]);

  const handleSave = (e) => {
    e.preventDefault();
    teacherService.updateStudent(studentId, formData).then((updated) => {
      setStudent(updated);
      setSuccessToast("Student record saved successfully!");
      setTimeout(() => setSuccessToast(""), 3500);
    });
  };

  if (isLoading) {
    return (
      <AppShell role="teacher">
        <PageContainer title="Student Record">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            Loading student dossier...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  if (errorMsg || !student) {
    return (
      <AppShell role="teacher">
        <PageContainer title="Access Restricted">
          <div className="p-8 text-center max-w-md mx-auto">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1">
              {errorMsg || "Record Not Found"}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              Under strict role-based class boundary isolation, teachers
              cannot access records outside their assigned cohorts.
            </p>
            <Link
              href="/teacher/students"
              className="px-4 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg text-xs font-semibold"
            >
              Back to My Students
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="teacher">
      <PageContainer
        title={`Student Record: ${student.name}`}
        subtitle={`Admission No: ${student.admissionNo} • ${student.classGrade} Section ${student.section}`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href={`/teacher/classes/${student.classId}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Class</span>
            </Link>

            <Link
              href={`/teacher/students/${student.id}/photo`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] rounded-lg shadow-2xs"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Update Photo</span>
            </Link>
          </div>
        }
      >
        {successToast && (
          <div className="mb-4 p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT: STUDENT PHOTO & STATUS CARD */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs text-center">
              <div className="relative w-36 h-48 mx-auto bg-[var(--bg-secondary)] rounded-xl overflow-hidden border-2 border-[var(--border-subtle)] flex items-center justify-center shadow-2xs">
                {student.photoUrl ? (
                  <img
                    src={student.photoUrl}
                    alt={student.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="p-4 text-center">
                    <Camera className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                    <span className="text-[11px] text-[var(--text-muted)]">
                      No Photo Uploaded
                    </span>
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      student.photoUrl
                        ? "bg-emerald-600 text-white"
                        : "bg-rose-600 text-white"
                    }`}
                  >
                    {student.photoUrl ? "300 DPI OK" : "Missing Photo"}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {student.name}
                </h3>
                <span className="text-xs tabular-nums text-[var(--text-muted)]">
                  Roll No: {student.rollNo} • {student.admissionNo}
                </span>
              </div>

              <div className="mt-4 pt-3 space-y-2 text-xs text-left">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Cohort:</span>
                  <strong className="text-[var(--text-primary)]">
                    {student.classGrade} - {student.section}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Parent DPDP Consent:</span>
                  <span
                    className={`font-semibold ${
                      student.consentStatus === "verified"
                        ? "text-emerald-700"
                        : "text-amber-700"
                    }`}
                  >
                    {student.consentStatus === "verified"
                      ? "✓ Digitally Signed"
                      : "Pending"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Record Readiness:</span>
                  <StatusChip
                    status={
                      student.completionStatus === "complete"
                        ? "approved"
                        : "rejected"
                    }
                    label={
                      student.completionStatus === "complete"
                        ? "Complete"
                        : "Incomplete"
                    }
                  />
                </div>
              </div>

              <div className="mt-5">
                <Link
                  href={`/teacher/students/${student.id}/photo`}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-workspace)] hover:bg-cyan-100 border border-[var(--border-subtle)] rounded-lg transition-colors"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Launch Camera Studio
                </Link>
              </div>
            </div>

            {/* SENSITIVE ADMINISTRATIVE FIELDS NOTICE */}
            <div className="p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-xl text-[11px] text-[var(--text-muted)] space-y-1">
              <div className="font-semibold text-[var(--text-secondary)] flex items-center gap-1">
                <Lock className="w-3 h-3 text-[var(--text-muted)]" />
                Administrative Scope Masking
              </div>
              <div>
                Financial accounts, billing details, and Aadhaar numbers are
                hidden from the teacher view to guarantee DPDP Act compliance.
              </div>
            </div>
          </div>

          {/* RIGHT: EDITABLE STUDENT DETAILS FORM */}
          <div className="lg:col-span-2">
            <form
              onSubmit={handleSave}
              className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-2xs space-y-4 text-xs"
            >
              <div className="pb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Student Identity & Emergency Information
                </h3>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Last updated: {student.updatedAt}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Class Roll Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.rollNo}
                    onChange={(e) =>
                      setFormData({ ...formData, rollNo: e.target.value })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg tabular-nums focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Date of Birth *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.dob}
                    placeholder="e.g. 12 May 2014"
                    onChange={(e) =>
                      setFormData({ ...formData, dob: e.target.value })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Gender
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) =>
                      setFormData({ ...formData, gender: e.target.value })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-card)]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Blood Group (Required for ID Card) *
                  </label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) =>
                      setFormData({ ...formData, bloodGroup: e.target.value })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-card)] tabular-nums"
                  >
                    <option value="">-- Select Blood Group --</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Parent Emergency Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.emergencyContact}
                    placeholder="+91 98000 00000"
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        emergencyContact: e.target.value,
                      })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg tabular-nums focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Father / Guardian Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.fatherName}
                    onChange={(e) =>
                      setFormData({ ...formData, fatherName: e.target.value })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">
                    Mother Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.motherName}
                    onChange={(e) =>
                      setFormData({ ...formData, motherName: e.target.value })
                    }
                    className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[var(--text-secondary)] mb-1">
                  Residential Address (Prints on ID Card Back)
                </label>
                <textarea
                  rows={2}
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  className="w-full p-2.5 border border-[var(--border-subtle)] rounded-lg text-xs"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2">
                <Link
                  href={`/teacher/classes/${student.classId}`}
                  className="px-4 py-2 border border-[var(--border-subtle)] text-[var(--text-secondary)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg font-bold hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] inline-flex items-center gap-1.5 shadow-2xs transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Save Student Record
                </button>
              </div>
            </form>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function StudentDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-8 text-center text-xs text-[var(--text-muted)]">
          Loading student dossier...
        </div>
      }
    >
      <StudentDetailContent />
    </React.Suspense>
  );
}

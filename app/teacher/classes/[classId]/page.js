"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import teacherService from "@/services/teacherService";
import {
  Users,
  Search,
  Filter,
  Plus,
  Camera,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Send,
} from "@/components/ui/icons";

function ClassStudentListContent() {
  const params = useParams();
  const classId = params?.classId || "class-6a";

  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [photoFilter, setPhotoFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    teacherService
      .getStudentsByClass(classId, {
        search: searchQuery,
        status: statusFilter,
        photoStatus: photoFilter,
      })
      .then((data) => {
        setStudents(data);
        setIsLoading(false);
      });
  }, [classId, searchQuery, statusFilter, photoFilter]);

  const classNameFormatted =
    classId === "class-6a" ? "Class 6 - Section A" : "Class 6 - Section B";

  return (
    <AppShell role="teacher">
      <PageContainer
        title={`${classNameFormatted} Roster`}
        subtitle="Manage student enrollment details, camera photo capture, and data completeness for your assigned cohort."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/teacher"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Classes</span>
            </Link>

            <Link
              href="/teacher/students/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Student</span>
            </Link>

            <Link
              href={`/teacher/submit/${classId}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#18181B] hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:hover:bg-[var(--bg-card)] dark:text-[#18181B] rounded-lg shadow-2xs transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Batch</span>
            </Link>
          </div>
        }
      >
        {/* FILTERS & SEARCH BAR */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 mb-6 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by name, roll no, or admission no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-card)] focus:ring-2 focus:ring-[#2563EB]/25 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="flex items-center gap-1 bg-[var(--bg-secondary)] p-1 rounded-lg">
              {[
                { id: "all", label: "All Students" },
                { id: "complete", label: "Ready" },
                { id: "incomplete", label: "Incomplete" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    statusFilter === tab.id
                      ? "bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-2xs"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={photoFilter}
              onChange={(e) => setPhotoFilter(e.target.value)}
              className="p-1.5 text-xs border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-card)]"
            >
              <option value="all">Photo: All</option>
              <option value="approved">Photo: Approved</option>
              <option value="flagged">Photo: Flagged</option>
              <option value="missing">Photo: Missing</option>
            </select>
          </div>
        </div>

        {/* ROSTER TABLE / CARDS */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xs overflow-hidden">
          <div className="p-4 bg-[var(--bg-workspace)] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Students ({students.length})
            </h3>
            <span className="text-xs text-[var(--text-muted)]">
              Teacher-Visible Attributes Only (Administrative Fields Hidden)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)] uppercase font-semibold">
                  <th className="py-2.5 px-3">Roll</th>
                  <th className="py-2.5 px-3">Student Name & Photo</th>
                  <th className="py-2.5 px-3">Admission No</th>
                  <th className="py-2.5 px-3">Blood Grp</th>
                  <th className="py-2.5 px-3">Emergency Contact</th>
                  <th className="py-2.5 px-3">Parent Consent</th>
                  <th className="py-2.5 px-3">Readiness</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {students.map((student) => {
                  const isComplete = student.completionStatus === "complete";
                  const hasPhoto = !!student.photoUrl;

                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-[var(--bg-workspace)] transition-colors"
                    >
                      <td className="py-3 px-3 tabular-nums font-bold text-[var(--text-secondary)]">
                        {student.rollNo}
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-12 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] overflow-hidden shrink-0 relative flex items-center justify-center">
                            {hasPhoto ? (
                              <img
                                src={student.photoUrl}
                                alt={student.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Camera className="w-4 h-4 text-slate-300" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-[var(--text-primary)]">
                              {student.name}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {student.gender} • DOB: {student.dob}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 tabular-nums text-[var(--text-secondary)]">
                        {student.admissionNo}
                      </td>

                      <td className="py-3 px-3">
                        {student.bloodGroup ? (
                          <span className="tabular-nums font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded text-[11px]">
                            {student.bloodGroup}
                          </span>
                        ) : (
                          <span className="text-rose-500 font-semibold text-[11px] italic">
                            Missing
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 tabular-nums text-[var(--text-secondary)]">
                        {student.emergencyContact}
                      </td>

                      <td className="py-3 px-3">
                        {student.consentStatus === "verified" ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            DPDP Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium">
                            <Clock className="w-3.5 h-3.5 text-amber-500" />
                            Pending Sign
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <StatusChip
                          status={isComplete ? "approved" : "rejected"}
                          label={isComplete ? "Ready" : "Incomplete"}
                        />
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/teacher/students/${student.id}/photo`}
                            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-md border border-[var(--border-subtle)] transition-colors"
                            title="Take / Update Photo"
                          >
                            <Camera className="w-3.5 h-3.5" />
                          </Link>

                          <Link
                            href={`/teacher/students/${student.id}`}
                            className="px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] rounded-md border border-[var(--border-subtle)] transition-colors"
                          >
                            Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function ClassStudentListPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-8 text-center text-xs text-[var(--text-muted)]">
          Loading class roster...
        </div>
      }
    >
      <ClassStudentListContent />
    </React.Suspense>
  );
}

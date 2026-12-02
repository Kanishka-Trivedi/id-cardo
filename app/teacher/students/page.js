"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import teacherService from "@/services/teacherService";
import { useWorkflow } from "@/context/WorkflowContext";
import {
  Users,
  Search,
  Plus,
  Camera,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
} from "lucide-react";

export default function TeacherStudentsPage() {
  const { workflowState } = useWorkflow();
  const isCustomSchool = workflowState && workflowState.scenario !== "existing_school";
  const customClasses = workflowState?.customClasses || [];
  const [selectedClass, setSelectedClass] = useState("all");
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (isCustomSchool) {
      const list = (workflowState?.customStudents || []).filter((s) => {
        const matchCls = selectedClass === "all" || s.classGrade === selectedClass;
        const matchSearch =
          !searchQuery.trim() ||
          s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.admissionNo?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchStatus =
          statusFilter === "all" || s.completionStatus === statusFilter;
        return matchCls && matchSearch && matchStatus;
      });
      setStudents(list);
      return;
    }

    const legacyClass = selectedClass === "all" ? "class-6a" : selectedClass;
    teacherService
      .getStudentsByClass(legacyClass, {
        search: searchQuery,
        status: statusFilter,
      })
      .then((data) => setStudents(data));
  }, [isCustomSchool, workflowState?.customStudents, selectedClass, searchQuery, statusFilter]);

  return (
    <AppShell role="teacher">
      <PageContainer
        title="Assigned Students Roster"
        subtitle="Manage student details and identity records across your assigned classroom cohorts."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/teacher/import"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
              <span>Bulk CSV Import</span>
            </Link>
            <Link
              href="/teacher/students/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 rounded-lg shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Student</span>
            </Link>
          </div>
        }
      >
        {/* COHORT SELECTOR & SEARCH */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-xs font-bold text-slate-700 whitespace-nowrap">
              Cohort:
            </span>
            <div className="inline-flex flex-wrap rounded-lg border border-slate-200 p-0.5 bg-slate-50">
              {isCustomSchool ? (
                <>
                  <button
                    onClick={() => setSelectedClass("all")}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      selectedClass === "all"
                        ? "bg-white text-cyan-800 shadow-xs font-bold"
                        : "text-slate-600"
                    }`}
                  >
                    All Configured Classes ({workflowState?.customStudents?.length || 0})
                  </button>
                  {customClasses.map((cls) => (
                    <button
                      key={cls.id}
                      onClick={() => setSelectedClass(cls.grade)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                        selectedClass === cls.grade
                          ? "bg-white text-cyan-800 shadow-xs font-bold"
                          : "text-slate-600"
                      }`}
                    >
                      {cls.grade}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <button
                    onClick={() => setSelectedClass("class-6a")}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      selectedClass === "class-6a" || selectedClass === "all"
                        ? "bg-white text-cyan-800 shadow-xs font-bold"
                        : "text-slate-600"
                    }`}
                  >
                    Class 6 - Section A
                  </button>
                  <button
                    onClick={() => setSelectedClass("class-6b")}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      selectedClass === "class-6b"
                        ? "bg-white text-cyan-800 shadow-xs font-bold"
                        : "text-slate-600"
                    }`}
                  >
                    Class 6 - Section B
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
            />
          </div>
        </div>

        {/* ROSTER TABLE */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Enrolled Students ({students.length})
            </h3>
            <span className="text-xs text-slate-500">
              Assigned Class Teacher:{" "}
              {isCustomSchool
                ? (workflowState?.customStaff || []).find((s) => s.role !== "School Admin")?.name || "Assigned Teacher"
                : "Mrs. Meera Krishnan"}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                  <th className="py-2.5 px-3">Roll</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Admission No</th>
                  <th className="py-2.5 px-3">Blood Grp</th>
                  <th className="py-2.5 px-3">Parent Contact</th>
                  <th className="py-2.5 px-3">Photo</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono font-bold text-slate-700">
                      {student.rollNo}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900">
                      {student.name}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600">
                      {student.admissionNo}
                    </td>
                    <td className="py-3 px-3">
                      {student.bloodGroup ? (
                        <span className="font-mono text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded text-[10px]">
                          {student.bloodGroup}
                        </span>
                      ) : (
                        <span className="text-rose-500 italic text-[11px]">
                          Missing
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600">
                      {student.emergencyContact}
                    </td>
                    <td className="py-3 px-3">
                      {student.photoUrl || student.photoStatus === "approved" ? (
                        <span className="text-emerald-700 font-medium text-[11px] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Attached
                        </span>
                      ) : (
                        <span className="text-rose-600 font-medium text-[11px] flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                          Missing
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <StatusChip
                        status={
                          student.completionStatus === "complete"
                            ? "approved"
                            : "rejected"
                        }
                        label={
                          student.completionStatus === "complete"
                            ? "Ready"
                            : "Incomplete"
                        }
                      />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/teacher/students/${student.id}/photo`}
                          className="p-1.5 text-cyan-600 hover:text-cyan-700 hover:bg-cyan-50 rounded-md border border-cyan-200"
                          title="Capture Photo"
                        >
                          <Camera className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          href={`/teacher/students/${student.id}`}
                          className="px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-cyan-700 hover:bg-slate-100 rounded-md border border-slate-300"
                        >
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}
